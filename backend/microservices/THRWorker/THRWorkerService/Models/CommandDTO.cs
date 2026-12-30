using System;
using System.Collections.Generic;
using System.Text;
using System.Text.Json;

namespace THRWorkerService.Models
{
	public class CommandDTO
	{
		public string Command { get; set; } = "";
		public JsonElement CommandConfiguration { get; set; }

		public bool IsValid()
		{
			return (!string.IsNullOrWhiteSpace(Command)
								&& CommandConfiguration.ValueKind == JsonValueKind.Object
								&& CommandConfiguration.EnumerateObject().MoveNext());
		}
	}
}
