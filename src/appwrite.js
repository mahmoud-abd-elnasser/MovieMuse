import {Databases, ID, Query, Client} from "appwrite";

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID
const API_ENDPOINT = import.meta.env.VITE_APPWRITE_API_ENDPOINT

const client = new Client()
    .setEndpoint(API_ENDPOINT)
    .setProject(PROJECT_ID)

const database = new Databases(client)

export const updateSearchCount = async (searchTerm, movie) => {
    if (!movie?.id) return;
    try {
        const result = await database.listDocuments(
            DATABASE_ID,
            COLLECTION_ID,
            [Query.equal('movie_id', movie.id), Query.limit(1)])

        if(result.documents.length > 0){
            const doc = result.documents[0]

            await database.updateDocument(
                DATABASE_ID,
                COLLECTION_ID,
                doc.$id,
                {
                count: (doc.count || 0) + 1,
                searchTerm
            })
        } else {
            await database.createDocument(
                DATABASE_ID,
                COLLECTION_ID,
                ID.unique(),
                {
                searchTerm,
                count: 1,
                movie_id: movie.id,
                poster_url: movie.poster_path
                    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                    : ''
            })
        }
    } catch (e) {
        console.error(e)

    }

}

export const getTrendingMovies = async () => {
    try {
        const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
            Query.limit(5),
            Query.orderDesc("count")
        ])

        return result.documents

    } catch (e) {
        console.error(e)

    }
}

