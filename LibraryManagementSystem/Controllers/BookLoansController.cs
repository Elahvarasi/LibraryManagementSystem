using LibraryManagementSystem.Data;
using LibraryManagementSystem.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LibraryManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookLoansController : ControllerBase
    {
        private readonly LibraryDbContext _context;

        public BookLoansController(LibraryDbContext context)
        {
            _context = context;
        }

        // GET: api/BookLoans
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BookLoan>>> GetBookLoans()
        {
            return await _context.BookLoans
                .Include(bl => bl.Book)
                .Include(bl => bl.Member)
                .ToListAsync();
        }

        // GET: api/BookLoans/5
        [HttpGet("{id}")]
        public async Task<ActionResult<BookLoan>> GetBookLoan(int id)
        {
            var bookLoan = await _context.BookLoans
                .Include(bl => bl.Book)
                .Include(bl => bl.Member)
                .FirstOrDefaultAsync(bl => bl.LoanId == id);

            if (bookLoan == null)
            {
                return NotFound();
            }

            return bookLoan;
        }

        // GET: api/BookLoans/Active
        [HttpGet("Active")]
        public async Task<ActionResult<IEnumerable<BookLoan>>> GetActiveLoans()
        {
            return await _context.BookLoans
                .Where(bl => !bl.IsReturned)
                .Include(bl => bl.Book)
                .Include(bl => bl.Member)
                .ToListAsync();
        }

        // GET: api/BookLoans/Overdue
        [HttpGet("Overdue")]
        public async Task<ActionResult<IEnumerable<BookLoan>>> GetOverdueLoans()
        {
            return await _context.BookLoans
                .Where(bl => !bl.IsReturned && bl.DueDate < DateTime.Now)
                .Include(bl => bl.Book)
                .Include(bl => bl.Member)
                .ToListAsync();
        }

        // POST: api/BookLoans (Borrow a book)
        [HttpPost]
        public async Task<ActionResult<BookLoan>> PostBookLoan([FromBody] BookLoanCreateDto loanDto)
        {
            try
            {
                // Validate input
                if (loanDto == null || loanDto.BookId <= 0 || loanDto.MemberId <= 0)
                {
                    return BadRequest(new { message = "Invalid book or member ID" });
                }
                var book = await _context.Books.FindAsync(loanDto.BookId);
                if (book == null)
                {
                    return NotFound(new { message = "Book not found" });
                }
                if (!book.IsAvailable)
                {
                    return BadRequest(new { message = "Book is not available" });
                }
                var member = await _context.Members.FindAsync(loanDto.MemberId);
                if (member == null)
                {
                    return NotFound(new { message = "Member not found" });
                }
                // Create loan
                var bookLoan = new BookLoan
                {
                    BookId = loanDto.BookId,
                    MemberId = loanDto.MemberId,
                    LoanDate = DateTime.Now,
                    DueDate = DateTime.Now.AddDays(14), // 2 weeks loan period
                    IsReturned = false
                };
                // Mark book as unavailable
                book.IsAvailable = false;
                _context.BookLoans.Add(bookLoan);
                await _context.SaveChangesAsync();
                return CreatedAtAction(nameof(GetBookLoan), new { id = bookLoan.LoanId }, bookLoan);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating loan", error = ex.Message });
            }
        }

        // PUT: api/BookLoans/Return/5
        [HttpPut("Return/{id}")]
        public async Task<IActionResult> ReturnBook(int id)
        {
            var bookLoan = await _context.BookLoans
                .Include(bl => bl.Book)
                .FirstOrDefaultAsync(bl => bl.LoanId == id);

            if (bookLoan == null)
            {
                return NotFound();
            }

            if (bookLoan.IsReturned)
            {
                return BadRequest("Book already returned");
            }

            bookLoan.IsReturned = true;
            bookLoan.ReturnDate = DateTime.Now;
            bookLoan.Book.IsAvailable = true;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/BookLoans/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBookLoan(int id)
        {
            var bookLoan = await _context.BookLoans.FindAsync(id);
            if (bookLoan == null)
            {
                return NotFound();
            }

            _context.BookLoans.Remove(bookLoan);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
