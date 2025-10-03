using System.Text.Json.Serialization;

namespace LibraryManagementSystem.Models
{
    public class Book
    {
        public int BookId { get; set; }
        public string Title { get; set; }
        public string Author { get; set; }
        public string? ISBN { get; set; }
        public int PublishedYear { get; set; }
        public bool IsAvailable { get; set; }
        public int LibraryId { get; set; }
        [JsonIgnore]  // Add this to prevent circular reference
        public Library? Library { get; set; }
    }
}
