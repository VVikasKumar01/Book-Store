import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import BookCard from '../components/BookCard';
import BookScroll from '../components/BookScroll';
import './HomePage.css';

const categories = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Biography', 'Fantasy', 'Mystery', 'Romance'];

const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.07 } },
};

const cardVariants = {
    hidden: { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

const HomePage = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
    const [category, setCategory] = useState(searchParams.get('category') || '');
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                setLoading(true);
                const params = new URLSearchParams();
                if (keyword) params.append('keyword', keyword);
                if (category) params.append('category', category);
                params.append('page', page);
                const { data } = await api.get(`/books?${params.toString()}`);
                setBooks(data.books);
                setPages(data.pages);
                setLoading(false);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to fetch books');
                setLoading(false);
            }
        };
        fetchBooks();
    }, [keyword, category, page]);

    const handleSearch = (e) => {
        e.preventDefault();
        const params = {};
        if (keyword) params.keyword = keyword;
        if (category) params.category = category;
        setSearchParams(params);
        setPage(1);
    };

    const handleCategoryClick = (cat) => {
        setCategory(cat === category ? '' : cat);
        setPage(1);
    };

    return (
        <div className="home-page">
            {/* ── Scrollytelling Hero ── */}
            <BookScroll />

            {/* ── Collection Section ── */}
            <section className="collection-intro" id="books">
                <motion.div
                    className="collection-intro__inner"
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                >
                    <span className="collection-intro__label">The Collection</span>
                    <h2 className="collection-intro__heading">
                        Every book is a door.<br />
                        <span className="gradient-text">Which will you open?</span>
                    </h2>
                </motion.div>
            </section>

            {/* ── Search & Filter ── */}
            <section className="search-section">
                <div className="search-section__inner">
                    <form className="search-form" onSubmit={handleSearch}>
                        <div className="search-input-wrapper">
                            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search titles, authors, genres…"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                className="search-input"
                            />
                        </div>
                        <button type="submit" className="search-btn">Search</button>
                    </form>

                    {/* Category Pills */}
                    <div className="category-pills">
                        {categories.map((cat) => (
                            <motion.button
                                key={cat}
                                className={`category-pill${category === cat ? ' active' : ''}`}
                                onClick={() => handleCategoryClick(cat)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.97 }}
                            >
                                {cat}
                            </motion.button>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Books Grid ── */}
            <section className="books-section">
                <div className="books-section__inner">
                    <h3 className="books-section__heading">
                        {category ? `${category}` : 'All Books'}
                        <span className="books-count">{books.length > 0 && !loading ? ` · ${books.length} titles` : ''}</span>
                    </h3>

                    {loading ? (
                        <div className="loading-state">
                            <div className="loading-state__spinner" />
                            <p>Fetching your next story…</p>
                        </div>
                    ) : error ? (
                        <div className="error-state">
                            <p>⚠ {error}</p>
                        </div>
                    ) : books.length === 0 ? (
                        <div className="empty-state">
                            <p>No books found. Try a different search or category.</p>
                        </div>
                    ) : (
                        <AnimatePresence>
                            <motion.div
                                className="books-grid"
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                            >
                                {books.map((book) => (
                                    <motion.div key={book._id} variants={cardVariants}>
                                        <BookCard book={book} />
                                    </motion.div>
                                ))}
                            </motion.div>
                        </AnimatePresence>
                    )}

                    {/* Pagination */}
                    {pages > 1 && (
                        <div className="pagination">
                            {[...Array(pages).keys()].map((x) => (
                                <button
                                    key={x + 1}
                                    className={`page-btn${page === x + 1 ? ' active' : ''}`}
                                    onClick={() => setPage(x + 1)}
                                >
                                    {x + 1}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* ── Brand Strip ── */}
            <section className="brand-strip">
                <motion.div
                    className="brand-strip__track"
                    animate={{ x: ['0%', '-50%'] }}
                    transition={{ duration: 22, ease: 'linear', repeat: Infinity }}
                >
                    {Array(8).fill(['Midnight Books', '·', 'Paper. Ink. Craft.', '·', 'Stories That Move You.', '·']).flat().map((word, i) => (
                        <span key={i} className={word === '·' ? 'brand-strip__dot' : 'brand-strip__word'}>{word}</span>
                    ))}
                </motion.div>
            </section>
        </div>
    );
};

export default HomePage;
