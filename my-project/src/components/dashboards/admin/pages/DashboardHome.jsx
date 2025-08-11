import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Code, Smartphone, Globe, Database, ArrowRight, MapPin, Phone, Mail, Zap, Users, Award, TrendingUp, Star, CheckCircle } from 'lucide-react';

const DashboardHome = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState({});
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Carousel slides data
  const slides = [
    {
      title: "Innovation in Software Development",
      subtitle: "Transforming Ideas into Digital Reality",
      description: "We create cutting-edge software solutions that drive business growth and digital transformation.",
      bg: "bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50",
      particles: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.1),transparent_50%)]"
    },
    {
      title: "Expert Web Development",
      subtitle: "Building the Future of Web",
      description: "From responsive websites to complex web applications, we deliver exceptional digital experiences.",
      bg: "bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50",
      particles: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_30%_70%,rgba(59,130,246,0.1),transparent_50%)]"
    },
    {
      title: "Mobile-First Solutions",
      subtitle: "Apps That Make a Difference",
      description: "Native and cross-platform mobile applications designed for performance and user engagement.",
      bg: "bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50",
      particles: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_70%_30%,rgba(147,51,234,0.1),transparent_50%)]"
    }
  ];

  // Projects data
  const projects = [
    {
      title: "E-Commerce Platform",
      description: "A comprehensive online marketplace with advanced features and seamless user experience.",
      tech: ["React", "Node.js", "MongoDB"],
      icon: <Globe className="w-8 h-8" />,
      gradient: "from-emerald-500 to-cyan-500"
    },
    {
      title: "Mobile Banking App",
      description: "Secure and intuitive mobile banking solution with real-time transactions and analytics.",
      tech: ["React Native", "Firebase", "Stripe"],
      icon: <Smartphone className="w-8 h-8" />,
      gradient: "from-blue-500 to-purple-500"
    },
    {
      title: "Healthcare Management System",
      description: "Digital platform for managing patient records, appointments, and medical workflows.",
      tech: ["Vue.js", "Python", "PostgreSQL"],
      icon: <Database className="w-8 h-8" />,
      gradient: "from-pink-500 to-rose-500"
    },
    {
      title: "AI-Powered Analytics",
      description: "Machine learning platform for business intelligence and predictive analytics.",
      tech: ["Python", "TensorFlow", "AWS"],
      icon: <Code className="w-8 h-8" />,
      gradient: "from-violet-500 to-purple-500"
    }
  ];

  // Track mouse movement for parallax effects
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Auto-slide functionality
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  // Intersection Observer for animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(prev => ({
              ...prev,
              [entry.target.id]: true
            }));
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('[data-animate]');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-white animate-pulse"></div>
        <div className="absolute top-20 left-10 w-96 h-96 bg-gradient-to-r from-blue-200/10 to-purple-200/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-gradient-to-r from-purple-200/10 to-blue-200/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-indigo-200/10 to-cyan-200/10 rounded-full blur-3xl animate-pulse delay-3000"></div>
      </div>

      {/* Hero Carousel Section */}
      <section className="relative h-screen overflow-hidden z-10">
        {/* Dynamic animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div 
            className="absolute inset-0 opacity-30 transition-all duration-1000"
            style={{
              background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.05) 50%, transparent 70%)`
            }}
          />
          {/* Floating animated elements */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-r from-blue-300/20 to-purple-300/20 rounded-full blur-xl animate-bounce" />
          <div className="absolute top-40 right-20 w-32 h-32 bg-gradient-to-r from-purple-300/20 to-blue-300/20 rounded-full blur-xl animate-bounce delay-1000" />
          <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-gradient-to-r from-cyan-300/20 to-indigo-300/20 rounded-full blur-xl animate-bounce delay-2000" />
        </div>

        <div className="relative h-full">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                index === currentSlide ? 'translate-x-0 opacity-100' : 
                index < currentSlide ? '-translate-x-full opacity-0' : 'translate-x-full opacity-0'
              }`}
            >
              <div className={`h-full flex items-center justify-center relative ${slide.bg} ${slide.particles}`}>
                {/* Advanced animated grid overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.05)_1px,transparent_1px)] bg-[size:40px_40px] animate-pulse" />
                
                {/* Floating geometric shapes */}
                <div className="absolute inset-0">
                  <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rotate-45 animate-spin" style={{animationDuration: '10s'}}></div>
                  <div className="absolute top-3/4 right-1/4 w-3 h-3 bg-purple-400 rounded-full animate-pulse delay-1000"></div>
                  <div className="absolute top-1/2 left-1/6 w-1 h-8 bg-gradient-to-b from-blue-400 to-purple-400 animate-pulse delay-2000"></div>
                </div>
                
                <div className="text-center text-gray-900 px-4 max-w-5xl relative z-10">
                  <div className={`transition-all duration-1000 delay-300 ${
                    index === currentSlide ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95'
                  }`}>
                    <h1 className="text-6xl md:text-8xl font-black mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent leading-tight animate-pulse">
                      {slide.title}
                    </h1>
                  </div>
                  <div className={`transition-all duration-1000 delay-500 ${
                    index === currentSlide ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                  }`}>
                    <h2 className="text-2xl md:text-4xl mb-8 font-light text-blue-700 animate-fade-in">
                      {slide.subtitle}
                    </h2>
                  </div>
                  <div className={`transition-all duration-1000 delay-700 ${
                    index === currentSlide ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                  }`}>
                    <p className="text-lg md:text-xl mb-10 text-gray-700 leading-relaxed">
                      {slide.description}
                    </p>
                  </div>
                  <div className={`transition-all duration-1000 delay-900 ${
                    index === currentSlide ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                  }`}>
                    <button className="group relative bg-gradient-to-r from-blue-500 to-purple-600 text-white px-10 py-4 rounded-full font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25 hover:rotate-1">
                      <span className="relative z-10">Get Started</span>
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-blue-500 rounded-full opacity-0 group-hover:opacity-20 animate-pulse"></div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Carousel Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-lg hover:bg-white/95 text-blue-600 p-4 rounded-full transition-all duration-500 hover:scale-110 border-2 border-blue-200 hover:border-purple-300 shadow-lg hover:shadow-2xl hover:shadow-blue-500/20 hover:rotate-12"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-lg hover:bg-white/95 text-purple-600 p-4 rounded-full transition-all duration-500 hover:scale-110 border-2 border-purple-200 hover:border-blue-300 shadow-lg hover:shadow-2xl hover:shadow-purple-500/20 hover:-rotate-12"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Enhanced Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`transition-all duration-500 rounded-full border-2 ${
                index === currentSlide 
                  ? 'w-8 h-3 bg-gradient-to-r from-blue-500 to-purple-500 border-white shadow-lg shadow-blue-500/30 animate-pulse' 
                  : 'w-3 h-3 bg-white/80 border-blue-300 hover:bg-blue-100 hover:border-purple-400 hover:scale-125'
              }`}
            />
          ))}
        </div>

        {/* Enhanced Company Name Overlay */}
        <div className="absolute top-8 left-8">
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent animate-pulse">
            SocialBytes Technologies
          </h1>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 px-4 bg-gradient-to-b from-white to-blue-50/30 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 right-10 w-64 h-64 bg-gradient-to-r from-blue-100/30 to-purple-100/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 left-10 w-48 h-48 bg-gradient-to-r from-purple-100/30 to-indigo-100/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div
            id="about"
            data-animate
            className={`text-center mb-20 transition-all duration-1000 ${
              isVisible.about ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            <h2 className="text-5xl md:text-7xl font-black text-gray-900 mb-8 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent animate-pulse">
              About SocialBytes Technologies
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              We are a leading software development company specializing in innovative digital solutions. 
              Our team of expert developers creates cutting-edge applications that transform businesses 
              and enhance user experiences across all platforms.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                icon: <Code className="w-12 h-12" />, 
                title: "Custom Development", 
                desc: "Tailored software solutions built to your exact specifications",
                gradient: "from-blue-500 to-cyan-500"
              },
              { 
                icon: <Smartphone className="w-12 h-12" />, 
                title: "Mobile Apps", 
                desc: "Native and cross-platform mobile applications",
                gradient: "from-purple-500 to-pink-500"
              },
              { 
                icon: <Globe className="w-12 h-12" />, 
                title: "Web Solutions", 
                desc: "Responsive websites and web applications",
                gradient: "from-emerald-500 to-teal-500"
              }
            ].map((service, index) => (
              <div
                key={index}
                data-animate
                id={`service-${index}`}
                className={`group relative text-center p-8 rounded-3xl bg-white/80 backdrop-blur-sm border-2 border-blue-100 hover:border-purple-200 transition-all duration-700 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20 hover:-rotate-2 ${
                  isVisible[`service-${index}`] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${index * 200}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-purple-50/50 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100/20 to-purple-100/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-pulse" />
                <div className={`bg-gradient-to-r ${service.gradient} p-4 rounded-2xl mb-6 inline-block group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500 shadow-lg group-hover:shadow-2xl`}>
                  <div className="text-white">{service.icon}</div>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900 group-hover:text-blue-700 transition-colors duration-500">{service.title}</h3>
                <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-500">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section className="py-24 px-4 bg-gradient-to-b from-blue-50/30 to-purple-50/30 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-purple-100/20 to-blue-100/20 rounded-full blur-3xl animate-pulse delay-500"></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-r from-blue-100/20 to-indigo-100/20 rounded-full blur-3xl animate-pulse delay-1500"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div
            id="projects-title"
            data-animate
            className={`text-center mb-20 transition-all duration-1000 ${
              isVisible['projects-title'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            <h2 className="text-5xl md:text-7xl font-black text-gray-900 mb-8 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent animate-pulse">
              Our Projects
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Explore some of our successful projects that showcase our expertise in delivering 
              high-quality software solutions across various industries.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {projects.map((project, index) => (
              <div
                key={index}
                data-animate
                id={`project-${index}`}
                className={`group relative bg-white/90 backdrop-blur-sm rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-blue-500/20 transition-all duration-700 transform hover:-translate-y-4 hover:rotate-1 border-2 border-blue-100 hover:border-purple-200 ${
                  isVisible[`project-${index}`] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-purple-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100/10 to-purple-100/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-pulse" />
                <div className="p-8 relative z-10">
                  <div className={`bg-gradient-to-r ${project.gradient} p-4 rounded-2xl mb-6 inline-block group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500 shadow-lg group-hover:shadow-2xl`}>
                    <div className="text-white">{project.icon}</div>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-900 group-hover:text-blue-700 transition-colors duration-500">{project.title}</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed group-hover:text-gray-700 transition-colors duration-500">{project.description}</p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.tech.map((tech, techIndex) => (
                      <span
                        key={techIndex}
                        className="bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-200 text-blue-700 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm group-hover:border-purple-300 group-hover:scale-105 transition-all duration-500"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <button className="group/btn flex items-center text-blue-600 hover:text-purple-600 transition-all duration-500 font-semibold hover:scale-105">
                    Learn More 
                    <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-2 group-hover/btn:scale-110 transition-transform duration-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-24 px-4 bg-gradient-to-b from-purple-50/30 to-white relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-32 right-32 w-60 h-60 bg-gradient-to-r from-indigo-100/30 to-purple-100/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-32 left-32 w-52 h-52 bg-gradient-to-r from-blue-100/30 to-cyan-100/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div
            id="location-title"
            data-animate
            className={`text-center mb-20 transition-all duration-1000 ${
              isVisible['location-title'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            <h2 className="text-5xl md:text-7xl font-black text-gray-900 mb-8 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent animate-pulse">
              Visit Our Office
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Located in the heart of the tech hub, our office is equipped with state-of-the-art 
              facilities to foster innovation and collaboration.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div
              id="contact-info"
              data-animate
              className={`transition-all duration-1000 ${
                isVisible['contact-info'] ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
              }`}
            >
              <h3 className="text-3xl font-bold mb-8 text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Get in Touch</h3>
              <div className="space-y-6">
                {[
                  { icon: <MapPin className="w-6 h-6" />, text: "123 Tech Street, Innovation District", gradient: "from-red-500 to-pink-500" },
                  { icon: <Phone className="w-6 h-6" />, text: "+1 (555) 123-4567", gradient: "from-green-500 to-emerald-500" },
                  { icon: <Mail className="w-6 h-6" />, text: "info@socialbytes.tech", gradient: "from-blue-500 to-cyan-500" }
                ].map((item, index) => (
                  <div key={index} className="flex items-center group">
                    <div className={`bg-gradient-to-r ${item.gradient} p-3 rounded-xl mr-4 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500 shadow-lg group-hover:shadow-2xl`}>
                      <div className="text-white">{item.icon}</div>
                    </div>
                    <span className="text-gray-600 text-lg group-hover:text-gray-900 group-hover:translate-x-2 transition-all duration-500">{item.text}</span>
                  </div>
                ))}
              </div>
              <button className="group mt-10 bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-10 py-4 rounded-full font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/25 hover:-rotate-2">
                <span className="relative z-10">Schedule a Visit</span>
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full blur opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
                <div className="absolute inset-0 bg-gradient-to-r from-teal-400 to-emerald-500 rounded-full opacity-0 group-hover:opacity-20 animate-pulse"></div>
              </button>
            </div>

            <div
              id="map-container"
              data-animate
              className={`transition-all duration-1000 ${
                isVisible['map-container'] ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
              }`}
            >
              <div className="bg-white p-3 rounded-3xl shadow-2xl border-2 border-blue-100 hover:border-purple-200 transition-all duration-500 hover:shadow-blue-500/20 hover:scale-105 hover:rotate-1">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.8267256228936!2d77.58493341482143!3d12.916456190892956!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae15d9a0b1e0ab%3A0x9a9e6e5b7a5c6e5d!2sBangalore%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1640234567890!5m2!1sen!2sin"
                  width="100%"
                  height="400"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="SocialBytes Technologies Location"
                  className="rounded-2xl hover:grayscale-0 grayscale-[20%] transition-all duration-700 hover:scale-[1.02]"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Footer */}
      <footer className="bg-gradient-to-b from-white to-blue-50 border-t-2 border-blue-100 py-16 px-4 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-1/4 w-40 h-40 bg-gradient-to-r from-blue-100/20 to-purple-100/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-1/4 w-48 h-48 bg-gradient-to-r from-purple-100/20 to-indigo-100/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <h3 className="text-3xl font-black mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent animate-pulse">
            SocialBytes Technologies
          </h3>
          <p className="text-gray-600 mb-8 text-lg hover:text-gray-800 transition-colors duration-500">
            Transforming ideas into digital reality through innovative software solutions.
          </p>
          <div className="border-t-2 border-gradient-to-r from-blue-200 to-purple-200 pt-8">
            <p className="text-gray-500 hover:text-gray-700 transition-colors duration-500">
              © 2025 SocialBytes Technologies. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DashboardHome;