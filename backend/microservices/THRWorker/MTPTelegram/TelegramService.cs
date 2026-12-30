using MTPTelegram.Auth;
using MTPTelegram.Models;
using System;
using System.Collections.Generic;
using System.Text;
using TL;
using WTelegram;

namespace MTPTelegram
{
	public class TelegramService
	{
		private readonly TelegramAuthSession _authSession;
		private Client _client;
		private TL.ChatBase _sourceChat;
		private List<TL.InputPeer> _targetPeers = new List<InputPeer>();

		public TelegramService(TelegramAuthSession authSession)
		{
			_authSession = authSession;
		}

		public async Task Start(StartConfigDTO config, CancellationToken cancellationToken)
		{
			if (_client == null)
			{
				Helpers.Log = (lvl, msg) => { };

				List<long> _allIDs = new List<long>();
				List<string> _enabledIDs = new List<string>();

				TelegramAuth telegramAuth = new TelegramAuth(config, _authSession);

				_client = new Client(telegramAuth.Config);
				TL.User user = await _client.LoginUserIfNeeded();

				//await _hubContext.Clients.All.SendAsync("SetUsername", $"@{user.username}");
				//await _hubContext.Clients.All.SendAsync("ReceiveLog", $"INFO: Client is Connected: @{user.username}");

				foreach (string network in networks)
					_enabledIDs.Add(network);

				if (!Directory.Exists(networksPath))
					Directory.CreateDirectory(networksPath);

				_enabledIDs.ForEach(x =>
				{
					string fileName = $"{x}.netw";
					string filePath = Path.Combine(networksPath, fileName);

					if (File.Exists(filePath))
					{
						_hubContext.Clients.All.SendAsync("ReceiveLog", $"INFO: {fileName} network is initialized");

						foreach (string line in File.ReadAllLines(filePath))
							if (!string.IsNullOrWhiteSpace(line) && long.TryParse(line.Trim(), out long parsedId))
								_allIDs.Add(parsedId);
					}
				});

				if (_allIDs.Count != 0)
				{
					await StartAutoForwarderAsync(_jsonConfig.SOURCE_ID, _allIDs);
					_isDisposed = false;
					return true;
				}
				else
				{
					await _hubContext.Clients.All.SendAsync("ReceiveLog", $"ERROR: No networks selected");
					await Stop();
					_isDisposed = false;
					return false;
				}
			}
			else
			{
				return false;
			}
		}
	}
}
