using Confluent.Kafka;
using System;
using System.Collections.Generic;
using System.Text;

namespace Messaging.Kafka
{
	public interface IKafkaConsumer : IDisposable
	{
		public void Consume(IEnumerable<string> topics, CancellationToken cancellationToken, Action<ConsumeResult<Ignore, string>> consumerAction = null, Action<ConsumeException> errorAction = null, int maxConcurrency = 10);
		public void Consume(string topic, CancellationToken cancellationToken, Action<ConsumeResult<Ignore, string>> consumerAction = null, Action<ConsumeException> errorAction = null, int maxConcurrency = 10);
	}
}
