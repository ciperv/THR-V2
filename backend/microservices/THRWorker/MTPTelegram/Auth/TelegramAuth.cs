using MTPTelegram.Models;
using System;
using System.Collections.Generic;
using System.Text;
using TL;

namespace MTPTelegram.Auth
{
	public class TelegramAuth
	{
		private readonly StartConfigDTO _startConfig;
		private readonly TelegramAuthSession _authSession;

		public TelegramAuth(StartConfigDTO startConfig, TelegramAuthSession authSession)
		{
			_startConfig = startConfig;
			_authSession = authSession;
		}

		public string Config(string what)
		{
			switch (what)
			{
				case "session_pathname":
					return Path.Combine(AppContext.BaseDirectory,
						$"{_startConfig.SESSION_PATH}.session");
				case "api_id":
					return _startConfig.API_ID.ToString();
				case "api_hash":
					return _startConfig.API_HASH;
				case "phone_number":
					return _startConfig.PHONE_NUMBER;
				case "verification_code":
					using (CancellationTokenSource cts = new CancellationTokenSource(TimeSpan.FromMinutes(5)))
					{
						return Task.Run(async () => await _authSession.WaitForCodeAsync(cts)).GetAwaiter().GetResult();
					}
				case "password":
					return _startConfig.PASSWORD;
				default:
					return null;
			}
		}
	}
}
