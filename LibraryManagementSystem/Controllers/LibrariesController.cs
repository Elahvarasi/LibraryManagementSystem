using LibraryManagementSystem.Data;
using LibraryManagementSystem.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LibraryManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LibrariesController : ControllerBase
    {
        private readonly LibraryDbContext _context;

        public LibrariesController(LibraryDbContext context)
        {
            _context = context;
        }

        // GET: api/Libraries
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetLibraries()
        {
            try
            {
                var libraries = await _context.Libraries
                    .Select(l => new
                    {
                        l.LibraryId,
                        l.Name,
                        l.Address,
                        BookCount = l.Books.Count()
                    })
                    .ToListAsync();
                return Ok(libraries);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving libraries", error = ex.Message });
            }
        }
        // GET: api/Libraries/5
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetLibrary(int id)
        {
            try
            {
                var library = await _context.Libraries
                    .Where(l => l.LibraryId == id)
                    .Select(l => new
                    {
                        l.LibraryId,
                        l.Name,
                        l.Address,
                        Books = l.Books.Select(b => new
                        {
                            b.BookId,
                            b.Title,
                            b.Author,
                            b.IsAvailable
                        }).ToList()
                    })
                    .FirstOrDefaultAsync();
                if (library == null)
                {
                    return NotFound();
                }
                return Ok(library);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving library", error = ex.Message });
            }
        }

        // POST: api/Libraries
        [HttpPost]
        public async Task<ActionResult<Library>> PostLibrary(Library library)
        {
            _context.Libraries.Add(library);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetLibrary), new { id = library.LibraryId }, library);
        }

        // PUT: api/Libraries/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutLibrary(int id, Library library)
        {
            if (id != library.LibraryId)
            {
                return BadRequest();
            }

            _context.Entry(library).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!LibraryExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // DELETE: api/Libraries/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteLibrary(int id)
        {
            var library = await _context.Libraries.FindAsync(id);
            if (library == null)
            {
                return NotFound();
            }

            _context.Libraries.Remove(library);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool LibraryExists(int id)
        {
            return _context.Libraries.Any(e => e.LibraryId == id);
        }
    }
}
