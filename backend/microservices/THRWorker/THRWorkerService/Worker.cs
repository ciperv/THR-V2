using MTPTelegram;
using MTPTelegram.Auth;
using Confluent.Kafka;
using Messaging.Kafka;
using MTPTelegram.Models;
using System.Text.Json;

namespace THRWorkerService
{
	public class Worker : BackgroundService
	{
		private const string KafkaGroup = "WORKER_SERVICE_GROUP";
		private const string KafkaHost = "localhost:9092";
		private const string MainCommandsTopic = "WORKER_MAINCOMMANDS_TOPIC";
		private const string LogsTopic = "WORKER_LOGS_TOPIC";
		private readonly ILogger<Worker> _logger;
		private TelegramService telegramService;
		private TelegramAuthSession telegramAuthSession;

		public Worker(ILogger<Worker> logger)
		{
			_logger = logger;
		}

		protected override async Task ExecuteAsync(CancellationToken mainCancellationToken)
		{
			_logger.LogInformation("Worker service started at: {time}", DateTimeOffset.Now);

			telegramAuthSession = new TelegramAuthSession(async (cts) =>
			#region VERIFICATION_CODE_DELEGATE
			{
#if DEBUG
				_logger.LogInformation("Code Required");
#endif
				using var stopConsumerCts = CancellationTokenSource.CreateLinkedTokenSource(cts.Token);

				using var kafkaConsumer = new KafkaConsumer(KafkaGroup, KafkaHost);

				while (!stopConsumerCts.Token.IsCancellationRequested)
				{
					Task consumerTask = Task.Factory.StartNew(
						() => kafkaConsumer.Consume("VERIFICATION_CODE_TOPIC", stopConsumerCts.Token, async (cr) =>
						{
							var value = cr.Message.Value?.Trim();
							if (string.Equals(value, "canceled", StringComparison.OrdinalIgnoreCase))
							{
								cts.Cancel();
								return;
							}

							if (await telegramAuthSession.ProvideCode(cr.Message.Value))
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
			#endregion
			});

			telegramService = new TelegramService(telegramAuthSession);

			_logger.LogInformation("Handler Started");

			List<string> constantTopics = new List<string>()
			{
				MainCommandsTopic,
			};

			while (!mainCancellationToken.IsCancellationRequested)
			{
				using var kafkaConsumer = new KafkaConsumer(KafkaGroup, KafkaHost);

				Task consumerTask = Task.Factory.StartNew(
					() => kafkaConsumer.Consume(constantTopics, mainCancellationToken, (cr) => CommandsRouter(cr, mainCancellationToken), ConsoleKafkaError),
					mainCancellationToken,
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


			//_logger.LogInformation($"verifcode: {telegramAuth.Config("verification_code")}");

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

		private void CommandsRouter(ConsumeResult<Ignore, string> consumeResult, CancellationToken cancellationToken)
		{
			switch (consumeResult.Topic)
			{
				case MainCommandsTopic:
					{
						try
						{
							Models.CommandDTO commandDTO = JsonSerializer.Deserialize<Models.CommandDTO>(consumeResult.Message.Value);

							if (commandDTO == null || !commandDTO.IsValid())
								throw new JsonException("JSON COMMAND IS NOT VALID");

							string command = commandDTO.Command.Trim();

							if (string.Equals(command, "start", StringComparison.OrdinalIgnoreCase))
							{
								StartConfigDTO config = JsonSerializer.Deserialize<StartConfigDTO>(commandDTO.CommandConfiguration)
									?? throw new JsonException("COMMAND CONFIG IS NOT VALID");

								telegramService.Start(config, cancellationToken);
							}
							else if (string.Equals(command, "stop", StringComparison.OrdinalIgnoreCase))
							{

							}
						}
						catch (JsonException ex)
						{
							Console.WriteLine($"Json Deserialize Error: {ex.Message}");
#if DEBUG
							Console.WriteLine($"Stacktrace:\n{ex}");
#endif
						}
						catch (Exception ex)
						{
							Console.WriteLine($"Error: {ex.Message}");
#if DEBUG
							Console.WriteLine($"Stacktrace:\n{ex}");
#endif
						}
					}
					break;
			}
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
