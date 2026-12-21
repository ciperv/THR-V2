using System;
using System.Collections.Generic;
using System.Text;

namespace MTPTelegram.Auth
{
	public class TelegramAuthSession
	{
		private TaskCompletionSource<string>? _tcs;
		private readonly Action<CancellationTokenSource> _codeRequireMethod;

		public TelegramAuthSession(Action<CancellationTokenSource> codeRequireMethod)
		{
			_codeRequireMethod = codeRequireMethod;
		}

		public Task<string> WaitForCodeAsync(CancellationTokenSource cancellationToken)
		{
			_tcs = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
			Task.Run(() => _codeRequireMethod(cancellationToken));
			return _tcs.Task.WaitAsync(cancellationToken.Token);
		}

		public Task<bool> ProvideCode(string code)
		{
			if (_tcs != null && !_tcs.Task.IsCompleted)
				return Task.FromResult(_tcs.TrySetResult(code));
			return Task.FromResult(false);
		}
	}
}
