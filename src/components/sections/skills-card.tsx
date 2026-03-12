import { Badge } from "@/components/ui/badge";
import { BentoCard } from "@/components/ui/bento-card";
import { SKILLS } from "@/lib/constants";

export const SkillsCard = () => {
  return (
    <BentoCard delay={0.15}>
      <h3 className="text-xs font-mono text-text-muted uppercase tracking-widest mb-4">
        Tools & Tech
      </h3>
      <div className="flex flex-wrap gap-2">
        {SKILLS.map((skill) => (
          <Badge key={skill}>{skill}</Badge>
        ))}
      </div>
    </BentoCard>
  );
};
