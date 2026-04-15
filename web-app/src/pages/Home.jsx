import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './Home.module.css'

const Home = () => {
    const [videos, setVideos] = useState([])

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const response = await fetch('/api/routes')
                if (!response.ok) {
                    throw new Error('Network response was not ok')
                }
                const data = await response.json()
                setVideos(data)
            } catch (error) {
                console.error('Error fetching videos:', error)
            }
        }

        fetchVideos()
    }, [])

    return (
        <div className={styles.homeContainer}>
            <div className={styles.content}>
                <h1 className={styles.headline}>Transforming Clinical Routines into Shared Adventures</h1>
                <p className={styles.bodyText}>
                    DialysisX makes treatment less boring and lonely by turning physical therapy into a game. Ride through
                    beautiful 4K virtual worlds alongside your fellow patients.
                </p>
            </div>
            <div className={styles.featuresGrid}>
                <div className={styles.featureCard}>
                    <h3>Visual Engine</h3>
                    <p>Experience world-class 4K city cycling routes without the overhead of a heavy 3D engine.</p>
                </div>
                <div className={styles.featureCard}>
                    <h3>Social Overlay</h3>
                    <p>See your teammates in real-time with synchronized avatars and dynamic name overlays.</p>
                </div>
                <div className={styles.featureCard}>
                    <h3>Route Flexibility</h3>
                    <p>Teams have the freedom to choose specific cities or scenic paths that interest them most.</p>
                </div>
            </div>
            <div className={styles.videoList}>
                <h2>Available Routes</h2>
                <ul>
                    {videos.map((video) => (
                        <li key={video.id}>
                            <Link to={`/stream/${video.id}`}>
                                {video.routeName} - {video.city}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}

export default Home
