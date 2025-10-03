using LibraryManagementSystem.Data;
using LibraryManagementSystem.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LibraryManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BooksController : ControllerBase
    {
        private readonly LibraryDbContext _context;

        public BooksController(LibraryDbContext context)
        {
            _context = context;
        }

        // GET: api/Books
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetBooks()
        {
            try
            {
                var books = await _context.Books
                    .Include(b => b.Library)
                    .Select(b => new
                    {
                        b.BookId,
                        b.Title,
                        b.Author,
                        b.ISBN,
                        b.PublishedYear,
                        b.IsAvailable,
                        b.LibraryId,
                        Library = new
                        {
                            b.Library.LibraryId,
                            b.Library.Name,
                            b.Library.Address
                        }
                    })
                    .ToListAsync();
                return Ok(books);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving books", error = ex.Message });
            }
        }
        // GET: api/Books/5
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetBook(int id)
        {
            try
            {
                var book = await _context.Books
                    .Include(b => b.Library)
                    .Where(b => b.BookId == id)
                    .Select(b => new
                    {
                        b.BookId,
                        b.Title,
                        b.Author,
                        b.ISBN,
                        b.PublishedYear,
                        b.IsAvailable,
                        b.LibraryId,
                        Library = new
                        {
                            b.Library.LibraryId,
                            b.Library.Name,
                            b.Library.Address
                        }
                    })
                    .FirstOrDefaultAsync();
                if (book == null)
                {
                    return NotFound();
                }
                return Ok(book);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving book", error = ex.Message });
            }
        }

        // GET: api/Books/Available
        [HttpGet("Available")]
        public async Task<ActionResult<IEnumerable<object>>> GetAvailableBooks()
        {
            try
            {
                var books = await _context.Books
                    .Include(b => b.Library)
                    .Where(b => b.IsAvailable)
                    .Select(b => new
                    {
                        b.BookId,
                        b.Title,
                        b.Author,
                        b.ISBN,
                        b.PublishedYear,
                        b.IsAvailable,
                        b.LibraryId,
                        Library = new
                        {
                            b.Library.LibraryId,
                            b.Library.Name,
                            b.Library.Address
                        }
                    })
                    .ToListAsync();
                return Ok(books);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving available books", error = ex.Message });
            }
        }
        // POST: api/Books
        [HttpPost]
        public async Task<ActionResult<Book>> PostBook(Book book)
        {
            _context.Books.Add(book);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetBook), new { id = book.BookId }, book);
        }

        // PUT: api/Books/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutBook(int id, Book book)
        {
            if (id != book.BookId)
            {
                return BadRequest(new { message = "Book ID mismatch" });
            }
            try
            {
                // Check if book exists
                var existingBook = await _context.Books.FindAsync(id);
                if (existingBook == null)
                {
                    return NotFound(new { message = "Book not found" });
                }
                // Update properties
                existingBook.Title = book.Title;
                existingBook.Author = book.Author;
                existingBook.ISBN = book.ISBN;
                existingBook.PublishedYear = book.PublishedYear;
                existingBook.LibraryId = book.LibraryId;
                existingBook.IsAvailable = book.IsAvailable;
                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!BookExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating book", error = ex.Message });
            }
        }
        // DELETE: api/Books/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBook(int id)
        {
            var book = await _context.Books.FindAsync(id);
            if (book == null)
            {
                return NotFound();
            }

            _context.Books.Remove(book);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool BookExists(int id)
        {
            return _context.Books.Any(e => e.BookId == id);
        }
    }
}
