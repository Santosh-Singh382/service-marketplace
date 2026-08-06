// HomePage — composes the home page sections.

import HeroSection from './home/HeroSection'
import CategoriesSection from './home/CategoriesSection'
import PopularServicesSection from './home/PopularServicesSection'
import WhyChooseUsSection from './home/WhyChooseUsSection'
import HowItWorksSection from './home/HowItWorksSection'
import TestimonialsSection from './home/TestimonialsSection'
import CTASection from './home/CTASection'
import { whyChooseUs } from '../../data/homeData'

const HomePage = () => {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <PopularServicesSection />
      <WhyChooseUsSection items={whyChooseUs} />
      <HowItWorksSection />
      <TestimonialsSection />
      <CTASection />
    </>
  )
}

export default HomePage
