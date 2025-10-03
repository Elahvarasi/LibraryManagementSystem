using System.Text.Json.Serialization;

namespace LibraryManagementSystem.Models
{
    public class Library
    {
        public int LibraryId { get; set; }
        public string Name { get; set; }
        public string? Address { get; set; }
        [JsonIgnore]  // Add this to prevent circular reference
        public ICollection<Book>? Books { get; set; }
    }
}
