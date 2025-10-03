// API Base URL
const API_URL = 'https://localhost:7115/api';

// Show/Hide sections
function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    document.getElementById(sectionId).style.display = 'block';

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');

    // Load data for the section
    if (sectionId === 'books') loadBooks();
    else if (sectionId === 'members') loadMembers();
    else if (sectionId === 'libraries') loadLibraries();
    else if (sectionId === 'loans') loadLoans();
    else if (sectionId === 'dashboard') loadDashboard();
}

// Load Dashboard Data
async function loadDashboard() {
    try {
        const [books, members, libraries, loans] = await Promise.all([
            fetch(`${API_URL}/Books`).then(r => r.json()),
            fetch(`${API_URL}/Members`).then(r => r.json()),
            fetch(`${API_URL}/Libraries`).then(r => r.json()),
            fetch(`${API_URL}/BookLoans/Active`).then(r => r.json())
        ]);

        document.getElementById('totalBooks').textContent = books.length;
        document.getElementById('totalMembers').textContent = members.length;
        document.getElementById('totalLibraries').textContent = libraries.length;
        document.getElementById('activeLoans').textContent = loans.length;
    } catch (error) {
        console.error('Error loading dashboard:', error);
        alert('Error loading dashboard data');
    }
}

// Load Books
async function loadBooks() {
    try {
        console.log('Fetching books from:', `${API_URL}/Books`); // Debug log
        const response = await fetch(`${API_URL}/Books`);
        // Check if response is ok
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        // Check if response has content
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            throw new Error("Response is not JSON");
        }
        const books = await response.json();
        console.log('Books loaded:', books); // Debug log
        const tbody = document.getElementById('booksTableBody');
        tbody.innerHTML = '';
        if (books.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No books found</td></tr>';
            return;
        }
        books.forEach(book => {
            const status = book.isAvailable ?
                '<span class="badge status-available">Available</span>' :
                '<span class="badge status-borrowed">Borrowed</span>';
            tbody.innerHTML += `
            <tr>
            <td>${book.bookId}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.isbn || 'N/A'}</td>
            <td>${book.publishedYear}</td>
            <td>${book.library?.name || 'N/A'}</td>
            <td>${status}</td>
            <td>
            <button class="btn btn-sm btn-warning action-btn" onclick="editBook(${book.bookId})">
            <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-danger action-btn" onclick="deleteBook(${book.bookId})">
            <i class="bi bi-trash"></i>
            </button>
            </td>
            </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading books:', error);
        alert('Error loading books: ' + error.message);
        const tbody = document.getElementById('booksTableBody');
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-danger">Error loading books. Please check console.</td></tr>';
    }
}
// Load Libraries for dropdown
async function loadLibrariesDropdown() {
    try {
        console.log('Fetching libraries from:', `${API_URL}/Libraries`);
        const response = await fetch(`${API_URL}/Libraries`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const libraries = await response.json();
        console.log('Libraries received:', libraries);
        const select = document.getElementById('bookLibrary');
        if (!select) {
            console.error('Library dropdown not found!');
            return;
        }
        select.innerHTML = '<option value="">Select Library</option>';
        if (libraries.length === 0) {
            select.innerHTML += '<option value="">No libraries available</option>';
            console.warn('No libraries found in database');
            return;
        }
        libraries.forEach(library => {
            select.innerHTML += `<option value="${library.libraryId}">${library.name}</option>`;
        });
        console.log('Libraries dropdown populated successfully');
    } catch (error) {
        console.error('Error loading libraries:', error);
        alert('Error loading libraries: ' + error.message);
        const select = document.getElementById('bookLibrary');
        if (select) {
            select.innerHTML = '<option value="">Error loading libraries</option>';
        }
    }
}

// Add Book
async function addBook() {
    const book = {
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        isbn: document.getElementById('bookISBN').value,
        publishedYear: parseInt(document.getElementById('bookYear').value),
        libraryId: parseInt(document.getElementById('bookLibrary').value),
        isAvailable: true
    };

    try {
        const response = await fetch(`${API_URL}/Books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(book)
        });

        if (response.ok) {
            alert('Book added successfully!');
            bootstrap.Modal.getInstance(document.getElementById('addBookModal')).hide();
            document.getElementById('addBookForm').reset();
            loadBooks();
        } else {
            alert('Error adding book');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error adding book');
    }
}

// Delete Book
async function deleteBook(id) {
    if (!confirm('Are you sure you want to delete this book?')) return;

    try {
        const response = await fetch(`${API_URL}/Books/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Book deleted successfully!');
            loadBooks();
        } else {
            alert('Error deleting book');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting book');
    }
}

// Load Members
async function loadMembers() {
    try {
        const response = await fetch(`${API_URL}/Members`);
        const members = await response.json();

        const tbody = document.getElementById('membersTableBody');
        tbody.innerHTML = '';

        members.forEach(member => {
            const date = new Date(member.membershipDate).toLocaleDateString();

            tbody.innerHTML += `
                <tr>
                    <td>${member.memberId}</td>
                    <td>${member.name}</td>
                    <td>${member.email}</td>
                    <td>${member.phone || 'N/A'}</td>
                    <td>${date}</td>
                    <td>
                        <button class="btn btn-sm btn-warning action-btn" onclick="editMember(${member.memberId})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger action-btn" onclick="deleteMember(${member.memberId})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading members:', error);
        alert('Error loading members');
    }
}

// Add Member
async function addMember() {
    const member = {
        name: document.getElementById('memberName').value,
        email: document.getElementById('memberEmail').value,
        phone: document.getElementById('memberPhone').value
    };

    try {
        const response = await fetch(`${API_URL}/Members`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(member)
        });

        if (response.ok) {
            alert('Member added successfully!');
            bootstrap.Modal.getInstance(document.getElementById('addMemberModal')).hide();
            document.getElementById('addMemberForm').reset();
            loadMembers();
        } else {
            alert('Error adding member');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error adding member');
    }
}

// Delete Member
async function deleteMember(id) {
    if (!confirm('Are you sure you want to delete this member?')) return;

    try {
        const response = await fetch(`${API_URL}/Members/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Member deleted successfully!');
            loadMembers();
        } else {
            alert('Error deleting member');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting member');
    }
}

// Load Libraries
async function loadLibraries() {
    try {
        const response = await fetch(`${API_URL}/Libraries`);
        const libraries = await response.json();

        const tbody = document.getElementById('librariesTableBody');
        tbody.innerHTML = '';

        libraries.forEach(library => {
            tbody.innerHTML += `
                <tr>
                    <td>${library.libraryId}</td>
                    <td>${library.name}</td>
                    <td>${library.address || 'N/A'}</td>
                    <td>${library.books?.length || 0}</td>
                    <td>
                        <button class="btn btn-sm btn-warning action-btn" onclick="editLibrary(${library.libraryId})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger action-btn" onclick="deleteLibrary(${library.libraryId})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading libraries:', error);
        alert('Error loading libraries');
    }
}

// Add Library
async function addLibrary() {
    const library = {
        name: document.getElementById('libraryName').value,
        address: document.getElementById('libraryAddress').value
    };

    try {
        const response = await fetch(`${API_URL}/Libraries`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(library)
        });

        if (response.ok) {
            alert('Library added successfully!');
            bootstrap.Modal.getInstance(document.getElementById('addLibraryModal')).hide();
            document.getElementById('addLibraryForm').reset();
            loadLibraries();
        } else {
            alert('Error adding library');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error adding library');
    }
}

// Delete Library
async function deleteLibrary(id) {
    if (!confirm('Are you sure you want to delete this library?')) return;

    try {
        const response = await fetch(`${API_URL}/Libraries/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Library deleted successfully!');
            loadLibraries();
        } else {
            alert('Error deleting library');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting library');
    }
}

// Load Loans
async function loadLoans() {
    try {
        const response = await fetch(`${API_URL}/BookLoans`);
        const loans = await response.json();

        const tbody = document.getElementById('loansTableBody');
        tbody.innerHTML = '';

        loans.forEach(loan => {
            const loanDate = new Date(loan.loanDate).toLocaleDateString();
            const dueDate = new Date(loan.dueDate).toLocaleDateString();
            const returnDate = loan.returnDate ? new Date(loan.returnDate).toLocaleDateString() : 'Not returned';

            const isOverdue = !loan.isReturned && new Date(loan.dueDate) < new Date();
            const status = loan.isReturned ?
                '<span class="badge bg-success">Returned</span>' :
                (isOverdue ? '<span class="badge status-overdue">Overdue</span>' :
                    '<span class="badge bg-info">Active</span>');

            tbody.innerHTML += `
                <tr>
                    <td>${loan.loanId}</td>
                    <td>${loan.book?.title || 'N/A'}</td>
                    <td>${loan.member?.name || 'N/A'}</td>
                    <td>${loanDate}</td>
                    <td>${dueDate}</td>
                    <td>${returnDate}</td>
                    <td>${status}</td>
                    <td>
                        ${!loan.isReturned ?
                    `<button class="btn btn-sm btn-success action-btn" onclick="returnBook(${loan.loanId})">
                                <i class="bi bi-check-circle"></i> Return
                            </button>` : ''}
                        <button class="btn btn-sm btn-danger action-btn" onclick="deleteLoan(${loan.loanId})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading loans:', error);
        alert('Error loading loans');
    }
}

// Load dropdowns for loan form
async function loadLoanDropdowns() {
    try {
        const [books, members] = await Promise.all([
            fetch(`${API_URL}/Books/Available`).then(r => r.json()),
            fetch(`${API_URL}/Members`).then(r => r.json())
        ]);

        const bookSelect = document.getElementById('loanBook');
        bookSelect.innerHTML = '<option value="">Select Book</option>';
        books.forEach(book => {
            bookSelect.innerHTML += `<option value="${book.bookId}">${book.title} - ${book.author}</option>`;
        });

        const memberSelect = document.getElementById('loanMember');
        memberSelect.innerHTML = '<option value="">Select Member</option>';
        members.forEach(member => {
            memberSelect.innerHTML += `<option value="${member.memberId}">${member.name}</option>`;
        });
    } catch (error) {
        console.error('Error loading dropdowns:', error);
    }
}

// Add Loan
async function addLoan() {
    const loan = {
        bookId: parseInt(document.getElementById('loanBook').value),
        memberId: parseInt(document.getElementById('loanMember').value)
    };

    try {
        const response = await fetch(`${API_URL}/BookLoans`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loan)
        });

        if (response.ok) {
            alert('Loan created successfully!');
            bootstrap.Modal.getInstance(document.getElementById('addLoanModal')).hide();
            document.getElementById('addLoanForm').reset();
            loadLoans();
            loadDashboard();
        } else {
            const error = await response.text();
            alert('Error creating loan: ' + error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error creating loan');
    }
}

// Return Book
async function returnBook(loanId) {
    if (!confirm('Mark this book as returned?')) return;

    try {
        const response = await fetch(`${API_URL}/BookLoans/Return/${loanId}`, {
            method: 'PUT'
        });

        if (response.ok) {
            alert('Book returned successfully!');
            loadLoans();
            loadDashboard();
        } else {
            alert('Error returning book');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error returning book');
    }
}

// Delete Loan
async function deleteLoan(id) {
    if (!confirm('Are you sure you want to delete this loan record?')) return;

    try {
        const response = await fetch(`${API_URL}/BookLoans/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Loan deleted successfully!');
            loadLoans();
        } else {
            alert('Error deleting loan');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting loan');
    }
}

// Placeholder edit functions
function editBook(id) {
    alert('Edit functionality - Coming soon! Book ID: ' + id);
}

function editMember(id) {
    alert('Edit functionality - Coming soon! Member ID: ' + id);
}

function editLibrary(id) {
    alert('Edit functionality - Coming soon! Library ID: ' + id);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    loadDashboard();

    // Load dropdowns when modals are opened
    document.getElementById('addBookModal').addEventListener('show.bs.modal', loadLibrariesDropdown);
    document.getElementById('addLoanModal').addEventListener('show.bs.modal', loadLoanDropdowns);
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    console.log('Page loaded');
    loadDashboard();
    // Load dropdowns when modals are opened
    const addBookModal = document.getElementById('addBookModal');
    if (addBookModal) {
        addBookModal.addEventListener('show.bs.modal', function () {
            console.log('Loading libraries dropdown...');
            loadLibrariesDropdown();
        });
    }
    const addLoanModal = document.getElementById('addLoanModal');
    if (addLoanModal) {
        addLoanModal.addEventListener('show.bs.modal', function () {
            console.log('Loading loan dropdowns...');
            loadLoanDropdowns();
        });
    }
});

// Edit Book - Load book data into modal
async function editBook(id) {
    try {
        console.log('Editing book ID:', id);
        // Fetch book details
        const response = await fetch(`${API_URL}/Books/${id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch book details');
        }
        const book = await response.json();
        console.log('Book data:', book);
        // Load libraries dropdown for edit modal
        await loadLibrariesDropdownForEdit();
        // Populate form fields
        document.getElementById('editBookId').value = book.bookId;
        document.getElementById('editBookTitle').value = book.title;
        document.getElementById('editBookAuthor').value = book.author;
        document.getElementById('editBookISBN').value = book.isbn || '';
        document.getElementById('editBookYear').value = book.publishedYear;
        document.getElementById('editBookLibrary').value = book.libraryId;
        document.getElementById('editBookAvailable').value = book.isAvailable.toString();
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('editBookModal'));
        modal.show();
    } catch (error) {
        console.error('Error loading book for edit:', error);
        alert('Error loading book details: ' + error.message);
    }
}
// Load Libraries dropdown for Edit modal
async function loadLibrariesDropdownForEdit() {
    try {
        const response = await fetch(`${API_URL}/Libraries`);
        if (!response.ok) {
            throw new Error('Failed to fetch libraries');
        }
        const libraries = await response.json();
        const select = document.getElementById('editBookLibrary');
        select.innerHTML = '<option value="">Select Library</option>';
        libraries.forEach(library => {
            select.innerHTML += `<option value="${library.libraryId}">${library.name}</option>`;
        });
    } catch (error) {
        console.error('Error loading libraries:', error);
    }
}
// Update Book
async function updateBook() {
    const bookId = document.getElementById('editBookId').value;
    const book = {
        bookId: parseInt(bookId),
        title: document.getElementById('editBookTitle').value,
        author: document.getElementById('editBookAuthor').value,
        isbn: document.getElementById('editBookISBN').value,
        publishedYear: parseInt(document.getElementById('editBookYear').value),
        libraryId: parseInt(document.getElementById('editBookLibrary').value),
        isAvailable: document.getElementById('editBookAvailable').value === 'true'
    };
    try {
        const response = await fetch(`${API_URL}/Books/${bookId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(book)
        });
        if (response.ok) {
            alert('Book updated successfully!');
            bootstrap.Modal.getInstance(document.getElementById('editBookModal')).hide();
            document.getElementById('editBookForm').reset();
            loadBooks();
        } else {
            const errorText = await response.text();
            alert('Error updating book: ' + errorText);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating book: ' + error.message);
    }
}

// Edit Member
async function editMember(id) {
    try {
        const response = await fetch(`${API_URL}/Members/${id}`);
        if (!response.ok) throw new Error('Failed to fetch member');
        const member = await response.json();
        document.getElementById('editMemberId').value = member.memberId;
        document.getElementById('editMemberName').value = member.name;
        document.getElementById('editMemberEmail').value = member.email;
        document.getElementById('editMemberPhone').value = member.phone || '';
        const modal = new bootstrap.Modal(document.getElementById('editMemberModal'));
        modal.show();
    } catch (error) {
        console.error('Error loading member:', error);
        alert('Error loading member details');
    }
}
// Update Member
async function updateMember() {
    const memberId = document.getElementById('editMemberId').value;
    const member = {
        memberId: parseInt(memberId),
        name: document.getElementById('editMemberName').value,
        email: document.getElementById('editMemberEmail').value,
        phone: document.getElementById('editMemberPhone').value,
        membershipDate: new Date().toISOString() // Keep existing date
    };
    try {
        const response = await fetch(`${API_URL}/Members/${memberId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(member)
        });
        if (response.ok) {
            alert('Member updated successfully!');
            bootstrap.Modal.getInstance(document.getElementById('editMemberModal')).hide();
            loadMembers();
        } else {
            alert('Error updating member');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating member');
    }
}

// Edit Library
async function editLibrary(id) {
    try {
        const response = await fetch(`${API_URL}/Libraries/${id}`);
        if (!response.ok) throw new Error('Failed to fetch library');
        const library = await response.json();
        document.getElementById('editLibraryId').value = library.libraryId;
        document.getElementById('editLibraryName').value = library.name;
        document.getElementById('editLibraryAddress').value = library.address || '';
        const modal = new bootstrap.Modal(document.getElementById('editLibraryModal'));
        modal.show();
    } catch (error) {
        console.error('Error loading library:', error);
        alert('Error loading library details');
    }
}
// Update Library
async function updateLibrary() {
    const libraryId = document.getElementById('editLibraryId').value;
    const library = {
        libraryId: parseInt(libraryId),
        name: document.getElementById('editLibraryName').value,
        address: document.getElementById('editLibraryAddress').value
    };
    try {
        const response = await fetch(`${API_URL}/Libraries/${libraryId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(library)
        });
        if (response.ok) {
            alert('Library updated successfully!');
            bootstrap.Modal.getInstance(document.getElementById('editLibraryModal')).hide();
            loadLibraries();
        } else {
            alert('Error updating library');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating library');
    }
}