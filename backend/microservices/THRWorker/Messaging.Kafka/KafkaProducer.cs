using Confluent.Kafka;
using System;
using System.Collections.Generic;
using System.Text;
using static Confluent.Kafka.ConfigPropertyNames;

namespace Messaging.Kafka
{
	public class KafkaProducer<TMessage> : IKafkaProducer<TMessage>
	{
		private readonly ProducerConfig _producerConfig;
		private IProducer<string, TMessage> producer;

		public KafkaProducer(ProducerConfig? producerConfig = null)
		{
			_producerConfig = producerConfig ?? new ProducerConfig
			{
				BootstrapServers = "localhost:9092",
				AllowAutoCreateTopics = true,
				Acks = Acks.All
			};
			producer = new ProducerBuilder<string, TMessage>(_producerConfig).Build();
		}

		public async Task ProduceAsync(TMessage message, CancellationToken cancellationToken)
		{
			try
			{
				DeliveryResult<string, TMessage> deliveryResult = await producer.ProduceAsync(topic: "TEST_TOPIC",
					new Message<string, TMessage>
					{
						Value = message
					},
					cancellationToken);
				Console.WriteLine($"Value: {deliveryResult.Value}\nPartitionOffset:{deliveryResult.TopicPartitionOffset}");
			}
			catch (Exception ex)
			{
				Console.WriteLine($"Error: {ex.Message}");
#if DEBUG
				Console.WriteLine($"Stacktrace:\n{ex}");
#endif
			}
			finally
			{
				producer.Flush(cancellationToken);
			}
		}

		public void Dispose()
		{
			producer.Dispose();
		}
	}
}
