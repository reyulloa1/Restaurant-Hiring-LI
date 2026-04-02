export type RoleQuestionType = "textarea" | "single-select";

export type RoleQuestionOption = {
  label: string;
  value: string;
};

export type RoleQuestion = {
  id: string;
  label: string;
  type: RoleQuestionType;
  required: boolean;
  helperText?: string;
  placeholder?: string;
  options?: RoleQuestionOption[];
};

export type RoleConfig = {
  id: string;
  title: string;
  department: "FOH" | "BOH";
  summary: string;
  wageRange: string;
  location: string;
  employmentType: string;
  jobDescription: string;
  responsibilities: string[];
  requirements: string[];
  expectations: string[];
  screeningQuestions: RoleQuestion[];
};

export const cultureFitQuestions: RoleQuestion[] = [
  {
    id: "pace",
    label: "What helps you stay focused and positive during a busy shift?",
    type: "textarea",
    required: true,
    helperText: "Keep it short — 2–4 sentences is perfect.",
    placeholder: "Describe how you handle pressure, pace, and teamwork."
  },
  {
    id: "teamwork",
    label: "How do you support teammates when the restaurant gets busy?",
    type: "textarea",
    required: true,
    helperText: "Keep it short — 2–4 sentences is perfect.",
    placeholder: "Share a practical example from past work."
  }
];

export const roleConfigs: RoleConfig[] = [
  {
    id: "server",
    title: "Server",
    department: "FOH",
    summary: "Deliver attentive table service, move quickly, and keep guests returning.",
    wageRange: "$18-$28/hr total compensation",
    location: "Carle Place, NY",
    employmentType: "Full-time",
    jobDescription:
      "Servers set the tone on the floor through confident menu knowledge, urgency, and clear communication with both guests and the kitchen.",
    responsibilities: [
      "Guide guests through the menu and make thoughtful recommendations.",
      "Maintain clean, organized sections and accurate order entry.",
      "Coordinate smoothly with hosts, food runners, and kitchen staff."
    ],
    requirements: [
      "Previous high-volume restaurant experience preferred.",
      "Strong guest communication and time management.",
      "Able to stay composed through peak service."
    ],
    expectations: [
      "Show urgency, professionalism, and follow-through on every shift.",
      "Be available for nights, weekends, and peak business hours.",
      "Support team execution instead of working in isolation."
    ],
    screeningQuestions: [
      {
        id: "guest_recovery",
        label: "Tell us about a time you turned around a difficult guest interaction.",
        type: "textarea",
        required: true,
        helperText: "Keep it short — 2–4 sentences is perfect.",
        placeholder: "Focus on the problem, your response, and the outcome."
      },
      {
        id: "menu_confidence",
        label: "How comfortable are you explaining menu items and making recommendations?",
        type: "single-select",
        required: true,
        options: [
          { label: "Very comfortable", value: "very_comfortable" },
          { label: "Somewhat comfortable", value: "somewhat_comfortable" },
          { label: "Need training but eager", value: "need_training" }
        ]
      }
    ]
  },
  {
    id: "line-cook",
    title: "Line Cook",
    department: "BOH",
    summary: "Execute stations with consistency, speed, and clean kitchen habits.",
    wageRange: "$20-$26/hr",
    location: "Carle Place, NY",
    employmentType: "Full-time",
    jobDescription:
      "Line cooks are responsible for organized prep, accurate execution, and staying sharp under sustained volume during service.",
    responsibilities: [
      "Prep and stock station before service starts.",
      "Cook to spec with consistency, cleanliness, and timing.",
      "Communicate ticket flow and kitchen needs clearly."
    ],
    requirements: [
      "Solid knife skills and line experience preferred.",
      "Comfort working on a station during high-volume shifts.",
      "Reliable attendance and attention to detail."
    ],
    expectations: [
      "Keep the station clean, stocked, and ready at all times.",
      "Work fast without letting quality slip.",
      "Stay coachable and responsive during service."
    ],
    screeningQuestions: [
      {
        id: "volume_station",
        label: "What station have you worked most recently, and what volume did you handle?",
        type: "textarea",
        required: true,
        helperText: "Keep it short — 2–4 sentences is perfect.",
        placeholder: "Include station type, pace, and responsibilities."
      },
      {
        id: "expo_feedback",
        label: "How do you usually respond when expo or a lead cook gives correction mid-service?",
        type: "single-select",
        required: true,
        options: [
          { label: "Adjust immediately and keep moving", value: "adjust_immediately" },
          { label: "Ask questions first, then adjust", value: "clarify_then_adjust" },
          { label: "Prefer feedback after service", value: "after_service" }
        ]
      }
    ]
  },
  {
    id: "shift-lead",
    title: "Shift Lead",
    department: "FOH",
    summary: "Lead service execution, coach staff, and keep operations moving under pressure.",
    wageRange: "$24-$32/hr",
    location: "Carle Place, NY",
    employmentType: "Full-time",
    jobDescription:
      "Shift leads keep the floor organized, solve issues in real time, and reinforce standards across guest experience, team communication, and closeout.",
    responsibilities: [
      "Coordinate team assignments and shift flow.",
      "Handle guest escalations with good judgment.",
      "Maintain service standards and support coaching in the moment."
    ],
    requirements: [
      "Leadership experience in restaurant or hospitality settings.",
      "Strong communication and decision-making.",
      "Able to balance guest recovery with operational priorities."
    ],
    expectations: [
      "Own the pace and professionalism of the shift.",
      "Coach clearly and hold standards without creating friction.",
      "Set the tone for urgency, accountability, and team support."
    ],
    screeningQuestions: [
      {
        id: "leadership_style",
        label: "How do you keep a team focused and accountable during a difficult shift?",
        type: "textarea",
        required: true,
        helperText: "Keep it short — 2–4 sentences is perfect.",
        placeholder: "Describe your approach with one practical example."
      },
      {
        id: "conflict_handling",
        label: "Which approach best matches how you handle staff conflict during service?",
        type: "single-select",
        required: true,
        options: [
          { label: "Address it quickly and directly", value: "direct" },
          { label: "De-escalate first, then resolve", value: "deescalate" },
          { label: "Escalate to ownership or management", value: "escalate" }
        ]
      }
    ]
  }
];

export function getRoleConfig(roleId: string) {
  return roleConfigs.find((role) => role.id === roleId);
}

export function getRoleTitle(roleId: string) {
  return getRoleConfig(roleId)?.title ?? roleId;
}
