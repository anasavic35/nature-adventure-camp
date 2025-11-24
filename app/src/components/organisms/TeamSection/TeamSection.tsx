import React, { useState, useEffect } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { supabase } from "../../../lib/supabaseClient";
import "./TeamSection.css";
import MemberCard from "../../molecules/MemberCard/MemberCard";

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
              <MemberCard key={member.id} member={member} />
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

        <div className="team-content" role="list" aria-label="Team members">
          {teamMembers.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
