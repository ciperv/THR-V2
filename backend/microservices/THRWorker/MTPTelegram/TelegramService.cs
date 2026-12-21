using MTPTelegram.Auth;
using MTPTelegram.Models;
using System;
using System.Collections.Generic;
using System.Text;
using TL;

namespace MTPTelegram
{
	public class TelegramService
	{
		private readonly TelegramAuthSession _authSession;
		private readonly Action _codeRequireMethod;

		public TelegramService(TelegramAuthSession authSession, Action codeRequireMethod)
		{
			_authSession = authSession;
			_codeRequireMethod = codeRequireMethod;
		}


	}
}
