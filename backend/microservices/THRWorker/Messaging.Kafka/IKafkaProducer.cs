using System;
using System.Collections.Generic;
using System.Text;

namespace Messaging.Kafka
{
	public interface IKafkaProducer<in TMessage> : IDisposable
	{
		public Task ProduceAsync(TMessage message, CancellationToken cancellationToken);
	}
}
