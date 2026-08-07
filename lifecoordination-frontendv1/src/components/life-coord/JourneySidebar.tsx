import React, { useState, useEffect } from "react";
import {
  Check,
  Lock,
  Sparkles,
  Book,
  Users,
  Heart,
  MessageCircle,
  GraduationCap,
  Compass,
  Target,
  Calendar,
  Globe,
  Shield,
  User,
  Bot,
  Baby,
} from "lucide-react";
import { cn } from "@/lib/utils";
import * as SelectPrimitive from "@radix-ui/react-select";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";

const ANONYMOUS_SUGGEST_VALUE = "__anonymous_suggest__";

// Custom SelectItem with green checkbox instead of tick
const GreenCheckboxSelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 focus:bg-accent focus:text-accent-foreground",
      className
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-4 w-4 items-center justify-center">
      {/* Always show checkbox box, filled when selected */}
      <div className="green-checkbox-box h-4 w-4 rounded-[2px] border-2 border-black bg-transparent flex items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="h-3 w-3 text-black" />
        </SelectPrimitive.ItemIndicator>
      </div>
    </span>

    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
GreenCheckboxSelectItem.displayName = SelectPrimitive.Item.displayName;

interface JourneyStep {
  id: number;
  title: string;
  icon: React.ReactNode;
  options?: { value: string; label: string }[];
  description?: string;
}

interface JourneySidebarProps {
  selections: { [key: string]: string };
  onSelectionChange: (stepId: number, value: string, subValue?: string) => void;
  completedSteps: number[];
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 1,
    title: "Current State",
    icon: <Compass className="w-4 h-4" />,
    options: [
      { value: "thriving", label: "Thriving" },
      { value: "persevering", label: "Persevering" },
      { value: "neutral", label: "Neutral" },
      { value: "challenged", label: "Challenged" },
    ],
  },
  // {
  //   id: 15,
  //   title: "Doctrinal Maturity",
  //   icon: <GraduationCap className="w-4 h-4" />,
  //   options: [
  //     { value: "1", label: "1 - Beginning" },
  //     { value: "2", label: "2 - Exploring" },
  //     { value: "3", label: "3 - Learning" },
  //     { value: "4", label: "4 - Growing" },
  //     { value: "5", label: "5 - Developing" },
  //     { value: "6", label: "6 - Maturing" },
  //     { value: "7", label: "7 - Established" },
  //     { value: "8", label: "8 - Strong" },
  //     { value: "9", label: "9 - Deep" },
  //     { value: "10", label: "10 - Seasoned" },
  //   ],
  // },
  {
    id: 2,
    title: "WLB Category",
    icon: <Target className="w-4 h-4" />,
    options: [
      { value: "spirit", label: "Spirit" },
      { value: "soul", label: "Soul" },
      { value: "body", label: "Body" },
      { value: "career", label: "Career" },
      { value: "finance", label: "Finance" },
      { value: "family", label: "Family" },
      { value: "relative", label: "Relative" },
      { value: "acquaintances", label: "Acquaintances" },
      { value: "advocate", label: "Advocate" },
      { value: "environment", label: "Environment" },
      // { value: "life-school", label: "Life School" },
      // { value: "bible", label: "Bible" },
      // { value: "accountability", label: "Accountability" },
      // { value: "learn", label: "Learn" },
      // { value: "reflections", label: "Reflections" },
      // { value: "practices", label: "Practices" },
      // { value: "periodics", label: "Periodics" },
      // { value: "bp", label: "BP" },
      // { value: "a-z-live-testimonies", label: "A-Z Live Testimonies" },
      // { value: "ai", label: "AI" },
      // { value: "contacto", label: "Contact" },
    ],
  },
  {
    id: 3,
    title: "A-Z Topic",
    icon: <Book className="w-4 h-4" />,
  },
  {
    id: 29,
    title: "Perspective",
    icon: <Baby className="w-4 h-4" />,
    options: [
      { value: "childhood", label: "-18 AND UNDER CHILDHOOD." },
      { value: "adulthood", label: "+18 AND OVER ADULTHOOD." },
    ],
  },
  {
    id: 30,
    title: "When did it happen?",
    icon: <Calendar className="w-4 h-4" />,
    options: [
      { value: "present", label: "Present" },
      { value: "past", label: "Past" },
      { value: "future", label: "Future" },
    ],
  },
  {
    id: 25,
    title: "Who is it for?",
    icon: <Users className="w-4 h-4" />,
    options: [
      { value: "child", label: "Child" },
      { value: "church", label: "Church" },
      { value: "colleague", label: "Colleague" },
      { value: "community", label: "Community" },
      { value: "family-member", label: "Family Member" },
      { value: "friend", label: "Friend" },
      { value: "neighbor", label: "Neighbor" },
      { value: "other", label: "Other" },
      { value: "parent", label: "Parent" },
      { value: "relative", label: "Relative" },
      { value: "self", label: "Self" },
      { value: "sibling", label: "Sibling" },
      { value: "spouse", label: "Spouse" },
    ],
  },

  // Commented out - might need in future
  // {
  //   id: 26,
  //   title: "Spirit Assessment",
  //   icon: <Heart className="w-4 h-4" />,
  //   options: [
  //     { value: "10", label: "10 - Thriving" },
  //     { value: "9", label: "9 - Strong" },
  //     { value: "8", label: "8 - Good" },
  //     { value: "7", label: "7 - Growing" },
  //     { value: "6", label: "6 - Stable" },
  //     { value: "5", label: "5 - Neutral" },
  //     { value: "4", label: "4 - Struggling" },
  //     { value: "3", label: "3 - Challenged" },
  //     { value: "2", label: "2 - Weak" },
  //     { value: "1", label: "1 - Critical" },
  //   ],
  // },
  // {
  //   id: 27,
  //   title: "Soul Assessment",
  //   icon: <Heart className="w-4 h-4" />,
  //   options: [
  //     { value: "10", label: "10 - Thriving" },
  //     { value: "9", label: "9 - Strong" },
  //     { value: "8", label: "8 - Good" },
  //     { value: "7", label: "7 - Growing" },
  //     { value: "6", label: "6 - Stable" },
  //     { value: "5", label: "5 - Neutral" },
  //     { value: "4", label: "4 - Struggling" },
  //     { value: "3", label: "3 - Challenged" },
  //     { value: "2", label: "2 - Weak" },
  //     { value: "1", label: "1 - Critical" },
  //   ],
  // },
  // {
  //   id: 28,
  //   title: "Body Assessment",
  //   icon: <Users className="w-4 h-4" />,
  //   options: [
  //     { value: "10", label: "10 - Thriving" },
  //     { value: "9", label: "9 - Strong" },
  //     { value: "8", label: "8 - Good" },
  //     { value: "7", label: "7 - Growing" },
  //     { value: "6", label: "6 - Stable" },
  //     { value: "5", label: "5 - Neutral" },
  //     { value: "4", label: "4 - Struggling" },
  //     { value: "3", label: "3 - Challenged" },
  //     { value: "2", label: "2 - Weak" },
  //     { value: "1", label: "1 - Critical" },
  //   ],
  // },
  // {
  //   id: 4,
  //   title: "Sub-Category",
  //   icon: <Target className="w-4 h-4" />,
  // },
  {
    id: 5,
    title: "Learn",
    icon: <GraduationCap className="w-4 h-4" />,
    description: "Structured, God-centered learning",
  },
  {
    id: 6,
    title: "Instructor",
    icon: <User className="w-4 h-4" />,
    description: "Real-time check-ins from instructors",
  },
  {
    id: 7,
    title: "Bible Foundation",
    icon: <Book className="w-4 h-4" />,
    description: "Engage with God's Word",
  },
  {
    id: 8,
    title: "Step Devotionals",
    icon: <Heart className="w-4 h-4" />,
    description: "Daily guided devotionals",
  },
  {
    id: 9,
    title: "Series",
    icon: <Sparkles className="w-4 h-4" />,
    description: "Comprehensive teaching series",
  },
  {
    id: 10,
    title: "Reflections",
    icon: <MessageCircle className="w-4 h-4" />,
    description: "Scripture-based journaling",
  },
  {
    id: 11,
    title: "Practice",
    icon: <Users className="w-4 h-4" />,
    description: "Live it out in relationships",
  },
  {
    id: 12,
    title: "Periodics",
    icon: <Calendar className="w-4 h-4" />,
    description: "Periodic encounters",
  },
  {
    id: 13,
    title: "Sphere",
    icon: <Globe className="w-4 h-4" />,
    description: "Church community connection",
  },
  {
    id: 14,
    title: "Accountability",
    icon: <Shield className="w-4 h-4" />,
    description: "Matched with mentors",
  },
  {
    id: 15,
    title: "Advisory Teacher",
    icon: <GraduationCap className="w-4 h-4" />,
    description: "Experienced teacher guidance",
  },
  {
    id: 16,
    title: "Counselor",
    icon: <Heart className="w-4 h-4" />,
    description: "Volunteer counselor connection",
  },
  {
    id: 17,
    title: "AI Settings",
    icon: <Bot className="w-4 h-4" />,
    options: [
      { value: "enabled", label: "AI Enabled" },
      { value: "disabled", label: "AI Disabled" },
      { value: "complimentary", label: "Complimentary AI" },
    ],
  },
];

// A-Z topics based on WLB category
const getAZTopics = (category: string) => {
  const baseTopics: { [key: string]: { value: string; label: string }[] } = {
    self: [
      { value: "anxiety", label: "Anxiety" },
      { value: "boundaries", label: "Boundaries" },
      { value: "confidence", label: "Confidence" },
      { value: "depression", label: "Depression" },
      { value: "emotions", label: "Emotions" },
      { value: "fear", label: "Fear" },
      { value: "grief", label: "Grief" },
      { value: "healing", label: "Healing" },
      { value: "identity", label: "Identity" },
      { value: "joy", label: "Joy" },
      { value: "kindness", label: "Kindness" },
      { value: "loneliness", label: "Loneliness" },
      { value: "mindfulness", label: "Mindfulness" },
      { value: "negativity", label: "Negativity" },
      { value: "overwhelm", label: "Overwhelm" },
      { value: "pornography", label: "Pornography" },
      { value: "quiet-time", label: "Quiet Time" },
      { value: "rest", label: "Rest" },
      { value: "self-worth", label: "Self-Worth" },
      { value: "trauma", label: "Trauma" },
      { value: "unforgiveness", label: "Unforgiveness" },
      { value: "vulnerability", label: "Vulnerability" },
      { value: "yearning", label: "Yearning" },
      { value: "zeal", label: "Zeal" },
    ],
    family: [
      { value: "adoption", label: "Adoption" },
      { value: "brother", label: "Brother" },
      { value: "counseling", label: "Counseling" },
      { value: "death", label: "Death" },
      { value: "events", label: "Events" },
      { value: "father", label: "Father" },
      { value: "gatherings", label: "Gatherings" },
      { value: "holidays", label: "Holidays" },
      { value: "mother", label: "Mother" },
      { value: "orphanage", label: "Orphanage" },
      { value: "quality-time", label: "Quality Time" },
      { value: "reconcile", label: "Reconcile" },
      { value: "sister", label: "Sister" },
      { value: "values", label: "Values" },
    ],
    career: [
      { value: "ambition", label: "Ambition" },
      { value: "burnout", label: "Burnout" },
      { value: "calling", label: "Calling" },
      { value: "direction", label: "Direction" },
      { value: "entrepreneurship", label: "Entrepreneurship" },
      { value: "fulfillment", label: "Fulfillment" },
      { value: "goals", label: "Goals" },
      { value: "honesty", label: "Honesty" },
      { value: "integrity", label: "Integrity" },
      { value: "job-search", label: "Job Search" },
      { value: "leadership", label: "Leadership" },
      { value: "mentorship", label: "Mentorship" },
      { value: "networking", label: "Networking" },
      { value: "purpose", label: "Purpose" },
      { value: "skills", label: "Skills" },
      { value: "vision", label: "Vision" },
    ],
    faith: [
      { value: "assurance", label: "Assurance" },
      { value: "baptism", label: "Baptism" },
      { value: "communion", label: "Communion" },
      { value: "discipleship", label: "Discipleship" },
      { value: "evangelism", label: "Evangelism" },
      { value: "fasting", label: "Fasting" },
      { value: "grace", label: "Grace" },
      { value: "holiness", label: "Holiness" },
      { value: "intercession", label: "Intercession" },
      { value: "joy", label: "Joy" },
      { value: "kingdom", label: "Kingdom" },
      { value: "love", label: "Love" },
      { value: "mercy", label: "Mercy" },
      { value: "obedience", label: "Obedience" },
      { value: "prayer", label: "Prayer" },
      { value: "repentance", label: "Repentance" },
      { value: "salvation", label: "Salvation" },
      { value: "worship", label: "Worship" },
      { value: "zeal", label: "Zeal" },
    ],
    finance: [
      { value: "budgeting", label: "Budgeting" },
      { value: "debt", label: "Debt" },
      { value: "generosity", label: "Generosity" },
      { value: "investing", label: "Investing" },
      { value: "saving", label: "Saving" },
      { value: "stewardship", label: "Stewardship" },
      { value: "tithing", label: "Tithing" },
    ],
    relatives: [
      { value: "aunts-uncles", label: "Aunts & Uncles" },
      { value: "cousins", label: "Cousins" },
      { value: "grandparents", label: "Grandparents" },
      { value: "in-laws", label: "In-Laws" },
      { value: "reconciliation", label: "Reconciliation" },
    ],
    acquaintances: [
      { value: "boundaries", label: "Boundaries" },
      { value: "evangelism", label: "Evangelism" },
      { value: "networking", label: "Networking" },
      { value: "trust", label: "Trust" },
    ],
    advocate: [
      { value: "justice", label: "Justice" },
      { value: "mercy", label: "Mercy" },
      { value: "orphans", label: "Orphans" },
      { value: "widows", label: "Widows" },
    ],
    environment: [
      { value: "home", label: "Home" },
      { value: "indoor", label: "Indoor Activities" },
      { value: "outdoor", label: "Outdoor Activities" },
      { value: "stewardship", label: "Stewardship" },
    ],
    spirit: [
      { value: "faith", label: "Faith" },
      { value: "belief-systems", label: "Belief Systems" },
      { value: "doctrine", label: "Doctrine" },
      { value: "worship", label: "Worship" },
      { value: "prayer", label: "Prayer" },
      { value: "scripture-engagement", label: "Scripture Engagement" },
      { value: "devotion", label: "Devotion" },
      { value: "spiritual-disciplines", label: "Spiritual Disciplines" },
      { value: "obedience", label: "Obedience" },
      { value: "reverence", label: "Reverence" },
      { value: "holiness", label: "Holiness" },
      { value: "discernment", label: "Discernment" },
      { value: "calling", label: "Calling" },
      { value: "purpose", label: "Purpose" },
      { value: "identity-in-god", label: "Identity in God" },
      { value: "conviction", label: "Conviction" },
      { value: "repentance", label: "Repentance" },
      { value: "forgiveness", label: "Forgiveness" },
      { value: "grace", label: "Grace" },
      { value: "mercy", label: "Mercy" },
      { value: "salvation", label: "Salvation" },
      { value: "baptism", label: "Baptism" },
      { value: "communion", label: "Communion" },
      { value: "deliverance", label: "Deliverance" },
      { value: "spiritual-authority", label: "Spiritual Authority" },
      { value: "intercession", label: "Intercession" },
      { value: "anointing", label: "Anointing" },
      { value: "spiritual-gifts", label: "Spiritual Gifts" },
      { value: "prophecy", label: "Prophecy" },
      { value: "healing-ministry", label: "Healing Ministry" },
      { value: "evangelism", label: "Evangelism" },
      { value: "discipleship", label: "Discipleship" },
      { value: "missions", label: "Missions" },
      { value: "apologetics", label: "Apologetics" },
      { value: "theology", label: "Theology" },
      { value: "spiritual-warfare", label: "Spiritual Warfare" },
      { value: "strongholds", label: "Strongholds" },
      { value: "soul-ties", label: "Soul-Ties (cross-link to Soul)" },
      { value: "idolatry", label: "Idolatry" },
      { value: "false-doctrine", label: "False Doctrine" },
      { value: "religious-trauma", label: "Religious Trauma" },
      { value: "church-hurt", label: "Church Hurt" },
      { value: "legalism", label: "Legalism" },
      { value: "pharisaic-mindset", label: "Pharisaic Mindset" },
      { value: "hypocrisy", label: "Hypocrisy" },
      { value: "lukewarm-faith", label: "Lukewarm Faith" },
      { value: "backsliding", label: "Backsliding" },
      { value: "restoration", label: "Restoration" },
      { value: "revival", label: "Revival" },
      { value: "awakening", label: "Awakening" },
    ],
    soul: [
      { value: "identity", label: "Identity" },
      { value: "self-concept", label: "Self-Concept" },
      { value: "self-worth", label: "Self-Worth" },
      { value: "self-esteem", label: "Self-Esteem" },
      { value: "self-image", label: "Self-Image" },
      { value: "personality", label: "Personality" },
      { value: "temperament", label: "Temperament" },
      { value: "character", label: "Character" },
      { value: "integrity", label: "Integrity" },
      { value: "emotional-health", label: "Emotional Health" },
      { value: "emotional-regulation", label: "Emotional Regulation" },
      { value: "emotional-intelligence", label: "Emotional Intelligence" },
      { value: "trauma", label: "Trauma" },
      { value: "childhood-trauma", label: "Childhood Trauma" },
      { value: "abandonment", label: "Abandonment" },
      { value: "rejection", label: "Rejection" },
      { value: "betrayal", label: "Betrayal" },
      { value: "grief", label: "Grief" },
      { value: "shame", label: "Shame" },
      { value: "guilt", label: "Guilt" },
      { value: "fear", label: "Fear" },
      { value: "anxiety", label: "Anxiety" },
      { value: "depression", label: "Depression" },
      { value: "loneliness", label: "Loneliness" },
      { value: "isolation", label: "Isolation" },
      { value: "anger", label: "Anger" },
      { value: "bitterness", label: "Bitterness" },
      { value: "resentment", label: "Resentment" },
      { value: "unforgiveness", label: "Unforgiveness" },
      { value: "jealousy", label: "Jealousy" },
      { value: "envy", label: "Envy" },
      { value: "pride", label: "Pride" },
      { value: "insecurity", label: "Insecurity" },
      { value: "control", label: "Control" },
      { value: "obsession", label: "Obsession" },
      { value: "compulsion", label: "Compulsion" },
      {
        value: "addiction-mental-emotional",
        label: "Addiction (mental/emotional layer)",
      },
      {
        value: "pornography-identity-attachment",
        label: "Pornography (identity + attachment layer)",
      },
      { value: "soul-ties", label: "Soul Ties" },
      { value: "attachment-styles", label: "Attachment Styles" },
      { value: "codependency", label: "Codependency" },
      { value: "people-pleasing", label: "People-Pleasing" },
      { value: "approval-addiction", label: "Approval Addiction" },
      { value: "validation-seeking", label: "Validation Seeking" },
      { value: "inner-child", label: "Inner Child" },
      { value: "inner-healing", label: "Inner Healing" },
      { value: "memory-wounds", label: "Memory Wounds" },
      { value: "cognitive-distortions", label: "Cognitive Distortions" },
      { value: "strongholds-mental", label: "Strongholds (mental)" },
      { value: "limiting-beliefs", label: "Limiting Beliefs" },
      { value: "victim-mindset", label: "Victim Mindset" },
      { value: "scarcity-mindset", label: "Scarcity Mindset" },
      { value: "poverty-mindset", label: "Poverty Mindset" },
      { value: "neglect-of-potential", label: "Neglect of Potential" },
      { value: "motivation", label: "Motivation" },
      { value: "drive", label: "Drive" },
      { value: "discipline", label: "Discipline" },
      { value: "focus", label: "Focus" },
      { value: "attention", label: "Attention" },
      { value: "burnout", label: "Burnout" },
      { value: "overthinking", label: "Overthinking" },
      { value: "rumination", label: "Rumination" },
      { value: "mental-fatigue", label: "Mental Fatigue" },
      { value: "purpose-confusion", label: "Purpose Confusion" },
      { value: "directionlessness", label: "Directionlessness" },
      { value: "vision-loss", label: "Vision Loss" },
      { value: "hope", label: "Hope" },
      { value: "meaning", label: "Meaning" },
      { value: "creativity", label: "Creativity" },
      { value: "expression", label: "Expression" },
      { value: "art-identity", label: "Art Identity" },
      { value: "tattoos", label: "Tattoos" },
    ],
    body: [
      { value: "physical-health", label: "Physical Health" },
      { value: "nutrition", label: "Nutrition" },
      { value: "hydration", label: "Hydration" },
      { value: "sleep", label: "Sleep" },
      { value: "rest", label: "Rest" },
      { value: "recovery", label: "Recovery" },
      { value: "exercise", label: "Exercise" },
      { value: "fitness", label: "Fitness" },
      { value: "strength", label: "Strength" },
      { value: "endurance", label: "Endurance" },
      { value: "mobility", label: "Mobility" },
      { value: "flexibility", label: "Flexibility" },
      { value: "pain-management", label: "Pain Management" },
      { value: "chronic-pain", label: "Chronic Pain" },
      { value: "fatigue", label: "Fatigue" },
      { value: "autoimmune-conditions", label: "Autoimmune Conditions" },
      {
        value: "nervous-system-regulation",
        label: "Nervous System Regulation",
      },
      { value: "stress-response", label: "Stress Response" },
      { value: "fight-flight", label: "Fight/Flight" },
      { value: "trauma-in-the-body", label: "Trauma in the Body" },
      { value: "somatic-memory", label: "Somatic Memory" },
      { value: "psychosomatic-illness", label: "Psychosomatic Illness" },
      { value: "hygiene", label: "Hygiene" },
      { value: "cleanliness", label: "Cleanliness" },
      { value: "body-care", label: "Body Care" },
      { value: "sexual-health", label: "Sexual Health" },
      { value: "reproductive-health", label: "Reproductive Health" },
      { value: "fertility", label: "Fertility" },
      { value: "hormonal-health", label: "Hormonal Health" },
      { value: "menstrual-health", label: "Menstrual Health" },
      { value: "mens-health", label: "Men's Health" },
      { value: "womens-health", label: "Women's Health" },
      { value: "aging", label: "Aging" },
      { value: "disability", label: "Disability" },
      { value: "special-needs", label: "Special Needs" },
      { value: "neurodiversity", label: "Neurodiversity" },
      {
        value: "addiction-physical-dependency",
        label: "Addiction (physical dependency)",
      },
      { value: "substance-abuse", label: "Substance Abuse" },
      { value: "alcohol", label: "Alcohol" },
      { value: "drugs", label: "Drugs" },
      { value: "nicotine", label: "Nicotine" },
      { value: "food-addiction", label: "Food Addiction" },
      { value: "eating-disorders", label: "Eating Disorders" },
      { value: "body-image", label: "Body Image" },
      { value: "obesity", label: "Obesity" },
      { value: "anorexia", label: "Anorexia" },
      { value: "bulimia", label: "Bulimia" },
      { value: "body-dysmorphia", label: "Body Dysmorphia" },
      { value: "self-harm", label: "Self-Harm" },
      { value: "physical-trauma", label: "Physical Trauma" },
      { value: "injury", label: "Injury" },
      { value: "accident-recovery", label: "Accident Recovery" },
      { value: "surgery-recovery", label: "Surgery Recovery" },
      { value: "disease-index", label: "Disease Index (A–Z system)" },
      { value: "aids", label: "AIDS" },
      { value: "hiv", label: "HIV" },
      { value: "cancer", label: "Cancer" },
      { value: "diabetes", label: "Diabetes" },
      { value: "heart-disease", label: "Heart Disease" },
      { value: "autoimmune-disorders", label: "Autoimmune Disorders" },
      { value: "genetic-disorders", label: "Genetic Disorders" },
      { value: "rare-diseases", label: "Rare Diseases" },
      { value: "marginalized-conditions", label: "Marginalized Conditions" },
      { value: "environment", label: "Environment" },
      { value: "living-conditions", label: "Living Conditions" },
      { value: "housing-security", label: "Housing Security" },
      { value: "homelessness", label: "Homelessness" },
      { value: "incarceration-health", label: "Incarceration Health" },
      { value: "poverty-conditions", label: "Poverty Conditions" },
      { value: "pollution-exposure", label: "Pollution Exposure" },
      { value: "work-environment", label: "Work Environment" },
      { value: "physical-safety", label: "Physical Safety" },
      { value: "abuse-physical", label: "Abuse (physical)" },
      { value: "domestic-violence", label: "Domestic Violence" },
      { value: "neglect", label: "Neglect" },
      { value: "touch-deprivation", label: "Touch Deprivation" },
      { value: "physical-boundaries", label: "Physical Boundaries" },
    ],
  };

  const topics = baseTopics[category] || baseTopics.self;
  return [...topics].sort((a, b) => a.label.localeCompare(b.label));
};

// Sub-categories based on A-Z topic
const getSubCategories = (topic: string) => {
  const subCategories: { [key: string]: { value: string; label: string }[] } = {
    pornography: [
      { value: "addiction", label: "Addiction" },
      { value: "recovery", label: "Recovery" },
      { value: "accountability", label: "Accountability" },
      { value: "purity", label: "Purity" },
    ],
    honesty: [
      { value: "workplace", label: "In Workplace" },
      { value: "relationships", label: "In Relationships" },
      { value: "with-self", label: "With Self" },
      { value: "with-god", label: "With God" },
    ],
    anxiety: [
      { value: "social", label: "Social Anxiety" },
      { value: "general", label: "General Anxiety" },
      { value: "panic", label: "Panic Attacks" },
      { value: "worry", label: "Chronic Worry" },
    ],
    depression: [
      { value: "mild", label: "Mild" },
      { value: "moderate", label: "Moderate" },
      { value: "severe", label: "Severe" },
      { value: "seasonal", label: "Seasonal" },
    ],
    prayer: [
      { value: "intercession", label: "Intercession" },
      { value: "petition", label: "Petition" },
      { value: "thanksgiving", label: "Thanksgiving" },
      { value: "warfare", label: "Spiritual Warfare" },
    ],
  };

  return (
    subCategories[topic] || [
      { value: "general", label: "General" },
      { value: "advanced", label: "Advanced" },
      { value: "practical", label: "Practical Application" },
    ]
  );
};

const JourneySidebar = ({
  selections,
  onSelectionChange,
  completedSteps,
}: JourneySidebarProps) => {
  const isStepUnlocked = (stepId: number) => {
    if (stepId === 1) return true;
    // if (stepId === 15) return completedSteps.includes(1); // Doctrinal Maturity after Current State - commented out
    if (stepId === 2) return completedSteps.includes(1); // WLB after Current State (Doctrinal Maturity commented out)
    if (stepId === 3) return completedSteps.includes(2); // A-Z after WLB
    // if (stepId === 4) return completedSteps.includes(3); // Sub-Category after A-Z - commented out
    if (stepId === 29) return completedSteps.includes(3); // Perspective after A-Z
    if (stepId === 30) return completedSteps.includes(29); // When did it happen? after Perspective
    if (stepId === 25) return completedSteps.includes(30); // Who is it for? after When did it happen?
    // if (stepId === 26) return completedSteps.includes(25); // Spirit after Perspective - commented out
    // if (stepId === 27) return completedSteps.includes(26); // Soul after Spirit - commented out
    // if (stepId === 28) return completedSteps.includes(27); // Body after Soul - commented out
    return completedSteps.includes(2);
  };

  const isStepCompleted = (stepId: number) => completedSteps.includes(stepId);

  const getStepNumber = (stepId: number) => {
    const stepNumberMap: Record<number, string> = {
      1: "1",
      15: "1.5",
      2: "2",
      3: "3",
      29: "4",
      30: "5",
      25: "6",
      26: "7",
      27: "8",
      28: "9",
      4: "10",
      5: "11",
      6: "12",
      7: "13",
      8: "14",
      9: "15",
      10: "16",
      11: "17",
      12: "18",
      13: "19",
      14: "20",
      16: "21",
      17: "22",
    };
    return stepNumberMap[stepId] || stepId.toString();
  };

  const renderDropdown = (step: JourneyStep) => {
    const unlocked = isStepUnlocked(step.id);
    const completed = isStepCompleted(step.id);

    // Dynamic options for A-Z topics (grouped by first letter)
    if (step.id === 3) {
      if (!selections["2"]) return null;
      const topics = getAZTopics(selections["2"]);
      const byLetter = topics.reduce<
        Record<string, { value: string; label: string }[]>
      >((acc, option) => {
        const letter = option.label.charAt(0).toUpperCase();
        if (!acc[letter]) acc[letter] = [];
        acc[letter].push(option);
        return acc;
      }, {});
      const letters = Object.keys(byLetter).sort();
      const isAnonymousSuggest = selections["3"] === ANONYMOUS_SUGGEST_VALUE;
      return (
        <div className="space-y-2">
          <Select
            value={selections["3"] || ""}
            onValueChange={(value) => onSelectionChange(3, value)}
            disabled={!unlocked}
          >
            <SelectTrigger
              className={cn(
                "w-full h-9 text-xs bg-background border",
                !unlocked && "opacity-50"
              )}
            >
              <div className="flex items-center gap-2 flex-1">
                {selections["3"] && (
                  <div className="h-3.5 w-3.5 rounded-none border-2 border-primary bg-transparent flex items-center justify-center flex-shrink-0">
                    <Check className="h-2.5 w-2.5 text-primary" />
                  </div>
                )}
                <SelectValue placeholder="Select topic..." />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-popover border z-50 max-h-48">
              {letters.map((letter) => (
                <SelectGroup key={letter}>
                  <SelectLabel className="pl-2 pr-2 py-1 text-xs font-semibold text-muted-foreground">
                    {letter}
                  </SelectLabel>
                  {byLetter[letter].map((option) => (
                    <GreenCheckboxSelectItem
                      key={option.value}
                      value={option.value}
                      className="text-xs ml-4"
                    >
                      {option.label}
                    </GreenCheckboxSelectItem>
                  ))}
                  <GreenCheckboxSelectItem
                    value={ANONYMOUS_SUGGEST_VALUE}
                    className="text-xs ml-4"
                  >
                    Submit your Anonymous Suggestion
                  </GreenCheckboxSelectItem>
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          {isAnonymousSuggest && (
            <Input
              placeholder="Enter your suggestion..."
              value={selections["3_suggestion"] ?? ""}
              onChange={(e) =>
                onSelectionChange(3, ANONYMOUS_SUGGEST_VALUE, e.target.value)
              }
              className="h-9 text-xs"
            />
          )}
        </div>
      );
    }

    // Dynamic options for sub-categories (hidden when anonymous suggestion is selected)
    if (step.id === 4) {
      if (!selections["3"] || selections["3"] === ANONYMOUS_SUGGEST_VALUE)
        return null;
      const subCats = getSubCategories(selections["3"]);
      return (
        <Select
          value={selections["4"] || ""}
          onValueChange={(value) => onSelectionChange(4, value)}
          disabled={!unlocked}
        >
          <SelectTrigger
            className={cn(
              "w-full h-9 text-xs bg-background border",
              !unlocked && "opacity-50"
            )}
          >
            <div className="flex items-center gap-2 flex-1">
              {selections["4"] && (
                <div className="h-3.5 w-3.5 rounded-[2px] border-2 border-black bg-transparent flex items-center justify-center flex-shrink-0">
                  <Check className="h-2.5 w-2.5 text-black" />
                </div>
              )}
              <SelectValue placeholder="Select sub-category..." />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-popover border z-50 max-h-48">
            {subCats.map((option) => (
              <GreenCheckboxSelectItem
                key={option.value}
                value={option.value}
                className="text-xs"
              >
                {option.label}
              </GreenCheckboxSelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    // Static options
    if (step.options) {
      // Default to "present" for "When did it happen?" step (id: 30)
      const currentValue =
        step.id === 30
          ? selections[step.id.toString()] || "present"
          : selections[step.id.toString()] || "";
      const hasValue = currentValue !== "";

      return (
        <Select
          value={currentValue}
          onValueChange={(value) => onSelectionChange(step.id, value)}
          disabled={!unlocked}
        >
          <SelectTrigger
            className={cn(
              "w-full h-9 text-xs bg-background border",
              !unlocked && "opacity-50"
            )}
          >
            <div className="flex items-center gap-2 flex-1">
              {hasValue && (
                <div className="h-3.5 w-3.5 rounded-[2px] border-2 border-black bg-transparent flex items-center justify-center flex-shrink-0">
                  <Check className="h-2.5 w-2.5 text-black" />
                </div>
              )}
              <SelectValue placeholder="Select..." />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-popover border z-50 max-h-48">
            {step.options.map((option) => (
              <GreenCheckboxSelectItem
                key={option.value}
                value={option.value}
                className="text-xs"
              >
                {option.label}
              </GreenCheckboxSelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    // Description-only steps (links to features)
    if (step.description) {
      return (
        <p className="text-[10px] text-muted-foreground pl-1">
          {step.description}
        </p>
      );
    }

    return null;
  };

  return (
    <>
      <style>{`
        [data-state=checked] .green-checkbox-box {
          background-color: transparent;
        }
      `}</style>
      <div className="w-72 bg-card border-r border-border flex flex-col h-full">
        {/* Header */}
        <div className="p-3 border-b border-border">
          <h2 className="font-semibold text-sm">Journey Steps</h2>
          <Button
            asChild
            variant="link"
            size="sm"
            className="p-0 h-auto text-xs text-primary"
          >
            <Link to="/auth">📝 Register to Memorize & Personalize</Link>
          </Button>
        </div>

        {/* Steps List */}
        <ScrollArea className="flex-1">
          <div className="p-3 space-y-3">
            {JOURNEY_STEPS.map((step) => {
              const unlocked = isStepUnlocked(step.id);
              const completed = isStepCompleted(step.id);

              return (
                <div key={step.id} className="space-y-1.5">
                  {/* Step Label */}
                  <div
                    className={cn(
                      "flex items-center gap-2 text-xs",
                      !unlocked && "opacity-50"
                    )}
                  >
                    {!unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                    ) : completed ? (
                      <Check className="w-3.5 h-3.5 text-primary" />
                    ) : (
                      <span className="text-muted-foreground">{step.icon}</span>
                    )}
                    <span
                      className={cn("font-medium", completed && "text-primary")}
                    >
                      {getStepNumber(step.id)}. {step.title}
                    </span>
                  </div>

                  {/* Dropdown or Description */}
                  <div className="pl-5">{renderDropdown(step)}</div>
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <Sparkles className="w-3 h-3" />
            <span>Complete each step to unlock the next</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default JourneySidebar;
