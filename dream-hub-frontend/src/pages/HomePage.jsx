import React from 'react'
import Header from '../components/Header'
import RecentJobsCarousel from '../components/RecentJobsCarousel'
// import OurServicesHome from '../components/MainOurServicesHome'
import OurClientsMarquee from '../components/OurClientsMarquee'
import OurTeam from '../components/OurTeam'
// import FeaturedService from '../components/MainServices'
import CoreServices from '../components/CoreServices'

const HomePage = () => {
  return (
    <div>
      <Header />
      <RecentJobsCarousel /> 
      {/* <MainOurServices /> */}
      {/* <FeaturedService /> */}
      <CoreServices />
      <OurClientsMarquee/>
      <OurTeam />   
    </div>
  )
}

export default HomePage
