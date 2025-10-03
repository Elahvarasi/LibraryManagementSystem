using LibraryManagementSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Reflection.Emit;

namespace LibraryManagementSystem.Data
{
    public class LibraryDbContext : DbContext
    {
        public LibraryDbContext(DbContextOptions<LibraryDbContext> options)
            : base(options)
        {
        }

        public DbSet<Book> Books { get; set; }
        public DbSet<Member> Members { get; set; }
        public DbSet<Library> Libraries { get; set; }
        public DbSet<BookLoan> BookLoans { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Book configuration
            modelBuilder.Entity<Book>(entity =>
            {
                entity.HasKey(b => b.BookId);
                entity.Property(b => b.Title).IsRequired().HasMaxLength(200);
                entity.Property(b => b.Author).IsRequired().HasMaxLength(100);
                entity.Property(b => b.ISBN).HasMaxLength(13);

                // Relationship: Book belongs to Library
                entity.HasOne(b => b.Library)
                      .WithMany(l => l.Books)
                      .HasForeignKey(b => b.LibraryId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // Member configuration
            modelBuilder.Entity<Member>(entity =>
            {
                entity.HasKey(m => m.MemberId);
                entity.Property(m => m.Name).IsRequired().HasMaxLength(100);
                entity.Property(m => m.Email).IsRequired().HasMaxLength(100);
                entity.Property(m => m.Phone).HasMaxLength(15);
            });

            // Library configuration
            modelBuilder.Entity<Library>(entity =>
            {
                entity.HasKey(l => l.LibraryId);
                entity.Property(l => l.Name).IsRequired().HasMaxLength(150);
                entity.Property(l => l.Address).HasMaxLength(250);
            });

            // BookLoan configuration
            modelBuilder.Entity<BookLoan>(entity =>
            {
                entity.HasKey(bl => bl.LoanId);

                entity.HasOne(bl => bl.Book)
                      .WithMany()
                      .HasForeignKey(bl => bl.BookId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(bl => bl.Member)
                      .WithMany()
                      .HasForeignKey(bl => bl.MemberId)
                      .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}