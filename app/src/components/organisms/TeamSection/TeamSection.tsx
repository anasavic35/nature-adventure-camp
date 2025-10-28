import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { supabase } from "../../../lib/supabaseClient";
import TeamCard from "../../molecules/TeamCard/TeamCard";
import "./TeamSection.css";

interface TeamMember {
  id: string;
  nameSurname: string;
  description: string;
  image_url?: string;
  created_at?: string;
}

const TeamSection: React.FC = () => {
  const { currentLanguage } = useLanguage();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Slider state
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const isDragging = useRef<boolean>(false);

  useEffect(() => {
    const fetchTeamMembers = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("team")
          .select("*")
          .order("created_at", { ascending: true });

        if (error) {
          throw error;
        }

        setTeamMembers(data || []);
      } catch (err) {
        console.error("Error fetching team members:", err);
        setError("Failed to load team members");
      } finally {
        setLoading(false);
      }
    };

    fetchTeamMembers();
  }, []);

  // Check if mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);

    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  // Auto-scroll functionality
  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
    }

    if (isAutoPlaying && !isPaused && teamMembers.length > 1) {
      autoPlayRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % teamMembers.length);
      }, 4000); // Change slide every 4 seconds
    }
  }, [isAutoPlaying, isPaused, teamMembers.length]);

  const stopAutoPlay = useCallback(() => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
      autoPlayRef.current = null;
    }
  }, []);

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
    isDragging.current = true;
    setIsPaused(true);
    stopAutoPlay();
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging.current) {
      touchEndX.current = e.targetTouches[0].clientX;
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging.current) return;

    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 30; // Reduced for better sensitivity
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && currentSlide < teamMembers.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else if (isRightSwipe && currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }

    // Reset values
    isDragging.current = false;
    touchStartX.current = 0;
    touchEndX.current = 0;

    // Resume auto-play after 3 seconds
    setTimeout(() => {
      setIsPaused(false);
    }, 3000);
  };

  // Mouse handlers for desktop drag
  const handleMouseDown = (e: React.MouseEvent) => {
    touchStartX.current = e.clientX;
    touchEndX.current = e.clientX;
    isDragging.current = true;
    setIsPaused(true);
    stopAutoPlay();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging.current) {
      touchEndX.current = e.clientX;
    }
  };

  const handleMouseUp = () => {
    if (!isDragging.current) return;

    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 30;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && currentSlide < teamMembers.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else if (isRightSwipe && currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }

    // Reset values
    isDragging.current = false;
    touchStartX.current = 0;
    touchEndX.current = 0;

    // Resume auto-play after 3 seconds
    setTimeout(() => {
      setIsPaused(false);
    }, 3000);
  };

  // Auto-play control
  useEffect(() => {
    startAutoPlay();
    return () => stopAutoPlay();
  }, [startAutoPlay, stopAutoPlay]);

  // Pause on hover (for desktop)
  const handleMouseEnter = () => {
    setIsPaused(true);
    stopAutoPlay();
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
  };

  const getTitle = () => {
    if (currentLanguage === "en") {
      return "Our Team";
    } else if (currentLanguage === "de") {
      return "Unser Team";
    }
    return "Naš tim";
  };

  if (loading) {
    return (
      <section className="team-section" aria-labelledby="team-section-title">
        <div className="team-container">
          <div className="team-loading" role="status" aria-live="polite">
            Loading team members...
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="team-section" aria-labelledby="team-section-title">
        <div className="team-container">
          <div className="team-error" role="alert">
            {error}
          </div>
        </div>
      </section>
    );
  }

  if (teamMembers.length === 0) {
    // Dodajemo test podatke za demonstraciju
    const testMembers: TeamMember[] = [
      {
        id: "1",
        nameSurname: "Marko Petrović",
        description:
          "Vodič i osnivač kampa sa 10 godina iskustva u planinarenju i avanturističkim aktivnostima.",
        image_url:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
      },
      {
        id: "2",
        nameSurname: "Ana Jovanović",
        description:
          "Stručnjak za sigurnost i prvu pomoć. Certifikovani instruktor za ekstremne sportove.",
        image_url:
          "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face",
      },
    ];

    return (
      <section className="team-section" aria-labelledby="team-section-title">
        <div className="team-container">
          <h2 id="team-section-title" className="team-title">
            {getTitle()}
          </h2>
          <div className="team-content" role="list" aria-label="Team members">
            {testMembers.map((member) => (
              <TeamCard key={member.id} member={member} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="team-section" aria-labelledby="team-section-title">
      <div className="team-container">
        <h2 id="team-section-title" className="team-title">
          {getTitle()}
        </h2>

        {/* Mobile Slider */}
        {isMobile && (
          <div className="team-slider-wrapper">
            <div
              className="team-slider"
              ref={sliderRef}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              role="list"
              aria-label="Team members slider"
            >
              <div
                className="team-slider-track"
                style={{
                  transform: `translateX(-${currentSlide * 100}%)`,
                  transition: "transform 0.5s ease-in-out",
                }}
              >
                {teamMembers.map((member) => (
                  <div key={member.id} className="team-slide">
                    <TeamCard member={member} />
                  </div>
                ))}
              </div>
            </div>

            {/* Dot Indicators */}
            {teamMembers.length > 1 && (
              <div
                className="team-dots"
                role="tablist"
                aria-label="Team member navigation"
              >
                {teamMembers.map((_, index) => (
                  <button
                    key={index}
                    className={`team-dot ${
                      index === currentSlide ? "active" : ""
                    }`}
                    onClick={() => {
                      setCurrentSlide(index);
                      setIsPaused(true);
                      stopAutoPlay();
                      setTimeout(() => setIsPaused(false), 2000);
                    }}
                    aria-label={`Go to team member ${index + 1}`}
                    role="tab"
                    aria-selected={index === currentSlide}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Desktop Grid */}
        {!isMobile && (
          <div className="team-content" role="list" aria-label="Team members">
            {teamMembers.map((member) => (
              <TeamCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default TeamSection;
