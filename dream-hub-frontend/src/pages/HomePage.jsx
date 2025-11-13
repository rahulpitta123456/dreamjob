import React from 'react'
import Header from '../components/Header'
import RecentJobsCarousel from '../components/RecentJobsCarousel'
import OurServicesHome from '../components/OurServicesHome'
import OurClientsMarquee from '../components/OurClientsMarquee'
import OurTeam from '../components/OurTeam'

const HomePage = () => {
  return (
    <div>
      <Header />
      <RecentJobsCarousel /> 
      <OurServicesHome />
      <OurClientsMarquee/>
      <OurTeam />   
    </div>
  )
}

export default HomePage
