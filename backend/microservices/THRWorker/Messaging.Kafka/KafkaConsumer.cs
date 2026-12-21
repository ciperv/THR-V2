using Confluent.Kafka;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Text;

namespace Messaging.Kafka
{
	public class KafkaConsumer : IKafkaConsumer
	{
		IConsumer<Ignore, string> consumer;
		private readonly ConsumerConfig _consumerConfig;

		public KafkaConsumer(string groupId, string bootstrapServers = "localhost:9092", AutoOffsetReset autoOffsetReset = AutoOffsetReset.Earliest, bool enableAutoCommit = false)
		{
			_consumerConfig = new ConsumerConfig
			{
				BootstrapServers = bootstrapServers,
				GroupId = groupId,
				AutoOffsetReset = autoOffsetReset,
				EnableAutoCommit = enableAutoCommit
			};
			consumer = new ConsumerBuilder<Ignore, string>(_consumerConfig).Build();
		}

		public void Consume(IEnumerable<string> topics, CancellationToken cancellationToken, Action<ConsumeResult<Ignore, string>>? consumerAction = null, Action<ConsumeException>? errorAction = null, int maxConcurrency = 10)
		{
			consumer.Subscribe(topics);

			using var semaphore = new SemaphoreSlim(maxConcurrency);
			var commitLock = new object();

			var pendingOffsets = new Dictionary<TopicPartition, SortedSet<long>>();
			var committedOffsets = new Dictionary<TopicPartition, long>();

			try
			{
				while (!cancellationToken.IsCancellationRequested)
				{
					ConsumeResult<Ignore, string>? result;

					try
					{
						result = consumer.Consume(cancellationToken);
					}
					catch (ConsumeException ex)
					{
						if (errorAction != null)
							errorAction(ex);
						else
							Console.WriteLine($"Consume error: {ex.Error.Reason}");

						continue;
					}
					catch (Exception ex) when (ex is not OperationCanceledException)
					{
						Console.WriteLine($"Error: {ex.Message}");
#if DEBUG
						Console.WriteLine($"Stacktrace:\n{ex}");
#endif
						continue;
					}

					if (result is null)
						continue;

					semaphore.Wait(cancellationToken);

					var tp = result.TopicPartition;
					var offset = result.Offset.Value;
					lock (commitLock)
					{
						if (!pendingOffsets.TryGetValue(tp, out var set))
						{
							set = new SortedSet<long>();
							pendingOffsets[tp] = set;
						}
						set.Add(offset);
					}

					_ = Task.Run(() =>
					{
						bool succeeded = false;
						try
						{
							if (consumerAction != null)
								consumerAction(result);
							else
								Console.WriteLine($"Value: {result.Message.Value} | Partition: {result.Partition.Value} | Offset: {result.Offset.Value}");

							succeeded = true;
						}
						catch (Exception ex)
						{
							Console.WriteLine($"Handler error: {ex.Message}");
#if DEBUG
							Console.WriteLine($"Stacktrace:\n{ex}");
#endif
						}
						finally
						{
							if (succeeded && _consumerConfig.EnableAutoCommit.GetValueOrDefault() == false)
							{
								CommitSafe(tp, offset);
							}

							semaphore.Release();
						}
					});
				}
			}
			catch (OperationCanceledException)
			{
#if DEBUG
				Console.WriteLine("Stopping consumer...");
#endif
			}
			finally
			{
				for (int i = 0; i < maxConcurrency; i++)
					semaphore.Wait();
			}

			void CommitSafe(TopicPartition tp, long offset)
			{
				lock (commitLock)
				{
					if (!pendingOffsets.TryGetValue(tp, out var set))
						return;

					set.Remove(offset);

					long offsetToCommit = set.Count == 0 ? offset + 1 : set.Min;

					if (committedOffsets.TryGetValue(tp, out var lastCommitted) && offsetToCommit <= lastCommitted)
						return;

					committedOffsets[tp] = offsetToCommit;
					consumer.Commit([new TopicPartitionOffset(tp, new Offset(offsetToCommit))]);
				}
			}
		}

		public void Consume(string topic, CancellationToken cancellationToken, Action<ConsumeResult<Ignore, string>>? consumerAction = null, Action<ConsumeException>? errorAction = null, int maxConcurrency = 10)
			=> Consume([topic], cancellationToken, consumerAction, errorAction, maxConcurrency);

		public void Dispose()
		{
			consumer.Close();
			consumer.Dispose();
		}
	}
}
