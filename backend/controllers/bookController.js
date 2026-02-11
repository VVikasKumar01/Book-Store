const Book = require('../models/Book');

// @desc    Fetch all books with search and filter
// @route   GET /api/books
// @access  Public
const getBooks = async (req, res) => {
    try {
        console.log('[DEBUG] getBooks called at:', new Date().toISOString());
        console.log('[DEBUG] req.query:', JSON.stringify(req.query));
        
        const pageSize = Number(req.query.pageSize) || 12;
        const page = Number(req.query.page) || 1;
        console.log(`[DEBUG] pageSize=${pageSize}, page=${page}`);
        
        const keyword = req.query.keyword
            ? {
                title: {
                    $regex: req.query.keyword,
                    $options: 'i',
                },
            }
            : {};
        console.log('[DEBUG] keyword filter:', JSON.stringify(keyword));
        
        const category = req.query.category ? { category: req.query.category } : {};
        console.log('[DEBUG] category filter:', JSON.stringify(category));

        const query = { ...keyword, ...category };
        console.log('[DEBUG] Final query object:', JSON.stringify(query));
        
        console.log('[DEBUG] Executing countDocuments...');
        const count = await Book.countDocuments(query);
        console.log(`[DEBUG] countDocuments result: ${count}`);
        
        console.log('[DEBUG] Executing find with limit and skip...');
        const books = await Book.find(query)
            .limit(pageSize)
            .skip(pageSize * (page - 1))
            .lean();
        
        console.log(`[DEBUG] Found ${books.length} books`);
        if (books.length > 0) {
            console.log('[DEBUG] First book:', JSON.stringify(books[0]));
        }
        
        const pages = Math.ceil(count / pageSize);
        console.log(`[DEBUG] Returning response: books.length=${books.length}, page=${page}, pages=${pages}, count=${count}`);
        res.json({ books, page, pages, count });
    } catch (error) {
        console.error('[CRITICAL ERROR] getBooks failed:', error.message);
        console.error('[CRITICAL ERROR] Stack:', error.stack);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Fetch single book
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (book) {
            res.json(book);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a book
// @route   POST /api/books
// @access  Private/Admin
const createBook = async (req, res) => {
    try {
        const { title, author, price, category, description, stock, image } = req.body;

        const book = new Book({
            title,
            author,
            price,
            category,
            description,
            stock,
            image,
        });

        const createdBook = await book.save();
        res.status(201).json(createdBook);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = async (req, res) => {
    try {
        const { title, author, price, category, description, stock, image } = req.body;

        const book = await Book.findById(req.params.id);

        if (book) {
            book.title = title || book.title;
            book.author = author || book.author;
            book.price = price || book.price;
            book.category = category || book.category;
            book.description = description || book.description;
            book.stock = stock !== undefined ? stock : book.stock;
            book.image = image || book.image;

            const updatedBook = await book.save();
            res.json(updatedBook);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (book) {
            await Book.deleteOne({ _id: req.params.id });
            res.json({ message: 'Book removed' });
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getBooks, getBookById, createBook, updateBook, deleteBook };
