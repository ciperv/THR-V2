using MTPTelegram;
using MTPTelegram.Auth;
using Confluent.Kafka;
using Messaging.Kafka;
using MTPTelegram.Models;

namespace THRWorkerService
{
	public class Worker : BackgroundService
	{
		private const string kafkaGroup = "WORKER_SERVICE_GROUP";
		private const string kafkaHost = "localhost:9092";
		private readonly ILogger<Worker> _logger;
		private TelegramAuthSession telegramAuthSession;

		public Worker(ILogger<Worker> logger)
		{
			_logger = logger;
		}

		protected override async Task ExecuteAsync(CancellationToken cancellationToken)
		{
			_logger.LogInformation("Worker service started at: {time}", DateTimeOffset.Now);

			telegramAuthSession = new TelegramAuthSession(async (cts) =>
			{
#if DEBUG
				_logger.LogInformation("Code Required");
#endif
				using var stopConsumerCts = CancellationTokenSource.CreateLinkedTokenSource(cts.Token);

				while (!stopConsumerCts.Token.IsCancellationRequested)
				{
					using var kafkaConsumer = new KafkaConsumer(kafkaGroup, kafkaHost);
					Task consumerTask = Task.Factory.StartNew(
						() => kafkaConsumer.Consume("VERIFICATION_CODE_TOPIC", stopConsumerCts.Token, cr =>
						{
							var value = cr.Message.Value?.Trim();
							if (string.Equals(value, "canceled", StringComparison.OrdinalIgnoreCase))
							{
								cts.Cancel();
								return;
							}

							if (telegramAuthSession.ProvideCode(cr.Message.Value).GetAwaiter().GetResult())
								stopConsumerCts.Cancel();
						}, ConsoleKafkaError),
						stopConsumerCts.Token,
						TaskCreationOptions.LongRunning,
						TaskScheduler.Default);

					try
					{
						await consumerTask;
					}
					catch (OperationCanceledException)
					{
						break;
					}
				}
			});

			TelegramAuth telegramAuth = new TelegramAuth(new StartConfig(), telegramAuthSession);

			_logger.LogInformation($"verifcode: {telegramAuth.Config("verification_code")}");

			//TelegramService telegramService = new TelegramService();

			//while (!stoppingToken.IsCancellationRequested)
			//{
			//	if (logger.IsEnabled(LogLevel.Information))
			//	{

			//	}
			//	await Task.Delay(interval, stoppingToken);
			//}


			//PRODUCE:::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

			//CancellationToken cancellationToken = new CancellationToken();
			//KafkaProducer<string> kafkaProducer = new KafkaProducer<string>();
			//Console.WriteLine("Writer");
			//while (true)
			//{
			//	Console.WriteLine("Enter q to stop");
			//	string input = Console.ReadLine();
			//	if (input != "q" && !string.IsNullOrEmpty(input))
			//	{
			//		Task.Run(async () =>
			//		{
			//			await kafkaProducer.ProduceAsync(input, cancellationToken);
			//		});
			//	}
			//	else if (input == "q")
			//		break;
			//	else
			//		continue;
			//}

			//::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
		}

		private void ConsoleKafkaLog(ConsumeResult<Ignore, string> result)
		{
			_logger.LogInformation($"Value: {result.Message.Value} | Partition: {result.Partition.Value} | Offset: {result.Offset.Value}");
		}

		private void ConsoleKafkaError(ConsumeException ex)
		{
			_logger.LogError($"Consume error: {ex.Error.Reason}");
		}
	}
}
