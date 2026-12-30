using System;
using System.Collections.Generic;
using System.Text;

namespace MTPTelegram.Models
{
	public class StartConfigDTO
	{
		public string SESSION_PATH { get; set; } = "";
		public string API_HASH { get; set; } = "";
		public long SOURCE_ID { get; set; } = -100;
		public int MSG_DELAY { get; set; } = 400;
		public long API_ID { get; set; } = 0;
		public string PHONE_NUMBER { get; set; } = "";
		public string PASSWORD { get; set; } = "";
		List<string> NETWORKS { get; set; } = new List<string>();
	}
}
