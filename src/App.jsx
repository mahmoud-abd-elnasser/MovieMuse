import {useEffect, useState} from 'react'

import Search from "./components/Search.jsx";
import Spinner from "./components/Spinner.jsx";
import MovieCard from "./components/MovieCard.jsx";
import {useDebounce} from "react-use";
import {getTrendingMovies, updateSearchCount} from "./appwrite.js";

const API_URL = import.meta.env.VITE_TMDB_API_URL;
const API_OPTIONS = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: `Bearer ${import.meta.env.VITE_TMDB_API_KEY}`
    }
};

const App = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [movies, setMovies] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [trendingMovies, setTrendingMovies] = useState([]);

    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

    useDebounce( () => setDebouncedSearchTerm(searchTerm), 1000, [searchTerm] )


    const fetchMovies = async (query = '') => {
        setIsLoading(true);
        setErrorMessage('')
        try {

            const endpoint = query ?
                `${API_URL}/search/movie?query=${encodeURIComponent(query)}` :
                `${API_URL}/discover/movie?sort_by=popularity.desc`
            const res = await fetch(endpoint, API_OPTIONS)

        if (!res.ok) {
            throw new Error('Failed to fetch movies')
        }

        const data = await res.json()

        if (data.response === "False") {
            setErrorMessage(data.Error || 'Failed to fetch movies')
            setMovies([])
        }

        setMovies(data.results || [])
            if ( query && data.results.length > 0 ) {
                await updateSearchCount(query, data.results[0])

            }
            return
        } catch (e) {
            console.error(`Error fetching movies : ${e.message}`)
            setErrorMessage("Error fetching movies. Please try again later.")

        } finally {
            setIsLoading(false);
        }
    }

    const loadTrendingMovies = async () => {
        try {
        const movies = await getTrendingMovies()
            setTrendingMovies(movies)
        } catch (e) {
            console.error(e)

        }
    }

    useEffect(() => {
        fetchMovies(debouncedSearchTerm)
    }, [debouncedSearchTerm]);

    useEffect(() => {
        loadTrendingMovies()

    }, [])

    return (
        <main>
            <div className='pattern' />
            <div className="wrapper">
                <header>
                    <img src="./hero.png" alt="Hero Banner" />
                    <h6>Find <span className="text-gradient">Movies</span> You'll Enjoy Without the Hassle</h6>
                <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
                </header>

                {trendingMovies.length > 0 && (
                    <section className="trending">
                        <h2 className="mb-10">Trending Movies</h2>

                        <ul>
                            {trendingMovies.map((movie, index) => (
                                <li key={movie.$id}>
                                    <p>{index +1}</p>
                                    <img src={movie.poster_url} alt="Poster Img"/>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <section className='all-movies'>
            <h2>All Movies</h2>
                    { isLoading ? <Spinner />
                        : errorMessage ? <p className="text-red-500">{errorMessage}</p>
                            : movies.length > 0 ? <ul>
                                {movies.map((movie) => (
                                    <MovieCard key={movie.id} movie={movie} />
                                ))}
                            </ul> : <p className="text-white">No matched movies found</p>
                    }
            </section>

            </div>
            </main>
    )
}
export default App
