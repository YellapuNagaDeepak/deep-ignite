export const MUSCLE_GROUPS = ["Chest", "Back", "Shoulders", "Arms", "Legs", "Core"] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export interface Exercise {
  /** Saved with each logged set, so renaming one splits its history. */
  name: string;
  group: MuscleGroup;
  target: string;
  equipment: string;
  /** Photos are public/exercises/<image>-0.webp (start) and -1.webp (end). */
  image: string;
  steps: string[];
  /** What to enter as the weight when the body is the load. */
  weightHint?: string;
}

const FULL_BODYWEIGHT = "Enter your bodyweight plus any added weight.";
const PUSH_UP_WEIGHT = "Enter about two thirds of your bodyweight, plus any added weight.";
const CORE_WEIGHT = "Enter about one third of your bodyweight, plus any added weight.";

export const EXERCISES: Exercise[] = [
  // Chest
  {
    name: "Bench Press", group: "Chest", target: "Middle chest", equipment: "Barbell", image: "bench-press",
    steps: [
      "Lie on a flat bench with feet on the floor and hands a little wider than your shoulders.",
      "Lower the bar slowly to the middle of your chest.",
      "Push it back up until your arms are straight.",
    ],
  },
  {
    name: "Incline Bench", group: "Chest", target: "Upper chest", equipment: "Barbell", image: "incline-bench",
    steps: [
      "Set the bench to about 30 degrees and grip the bar wider than your shoulders.",
      "Lower the bar slowly to your upper chest.",
      "Push it straight up, keeping your back on the bench.",
    ],
  },
  {
    name: "Decline Bench Press", group: "Chest", target: "Lower chest", equipment: "Barbell", image: "decline-bench-press",
    steps: [
      "Hook your legs under the pads and lie back with your head lower than your hips.",
      "Lower the bar slowly to your lower chest.",
      "Push it up until your arms are straight. Use a spotter for heavy sets.",
    ],
  },
  {
    name: "Chest Press Machine", group: "Chest", target: "Middle chest", equipment: "Machine", image: "chest-press-machine",
    steps: [
      "Set the seat so the handles are level with the middle of your chest.",
      "Push the handles forward until your arms are almost straight.",
      "Come back slowly without letting the weights touch down.",
    ],
  },
  {
    name: "Incline Dumbbell Press", group: "Chest", target: "Upper chest", equipment: "Dumbbells", image: "incline-dumbbell-press",
    steps: [
      "Sit back on a bench set to about 30 degrees, dumbbells beside your upper chest.",
      "Push both dumbbells up until your arms are straight.",
      "Lower them slowly until you feel a stretch in your chest.",
    ],
  },
  {
    name: "Decline Dumbbell Press", group: "Chest", target: "Lower chest", equipment: "Dumbbells", image: "decline-dumbbell-press",
    steps: [
      "Lock your legs in and lie back on a decline bench, dumbbells beside your chest.",
      "Push both dumbbells straight up.",
      "Lower them slowly, keeping your wrists above your elbows.",
    ],
  },
  {
    name: "Dumbbell Flyes", group: "Chest", target: "Middle chest", equipment: "Dumbbells", image: "dumbbell-flyes",
    steps: [
      "Lie on a flat bench with the dumbbells above your chest, palms facing each other.",
      "Keep a slight bend in your elbows and open your arms wide.",
      "Squeeze your chest to bring the dumbbells back together.",
    ],
  },
  {
    name: "Cable Crossover", group: "Chest", target: "Lower chest", equipment: "Cable", image: "cable-crossover",
    steps: [
      "Set the pulleys high, hold both handles and step forward.",
      "With elbows slightly bent, pull your hands down and together in front of you.",
      "Squeeze your chest, then open your arms slowly.",
    ],
  },
  {
    name: "Chest Dips", group: "Chest", target: "Lower chest", equipment: "Bodyweight", image: "chest-dips",
    weightHint: FULL_BODYWEIGHT,
    steps: [
      "Hold yourself up on the bars with straight arms and lean forward a little.",
      "Bend your elbows and lower yourself until you feel a stretch in your chest.",
      "Push back up to the start.",
    ],
  },
  {
    name: "Push-ups", group: "Chest", target: "Whole chest", equipment: "Bodyweight", image: "push-ups",
    weightHint: PUSH_UP_WEIGHT,
    steps: [
      "Put your hands a little wider than your shoulders, body in a straight line.",
      "Lower yourself until your chest almost touches the floor.",
      "Push back up without letting your hips drop.",
    ],
  },

  // Back
  {
    name: "Deadlift", group: "Back", target: "Lower back and legs", equipment: "Barbell", image: "deadlift",
    steps: [
      "Stand with the bar over the middle of your feet, then bend down and grip it.",
      "Keep your back flat and chest up, and push the floor away with your legs.",
      "Stand tall, then lower the bar the same way, close to your legs.",
    ],
  },
  {
    name: "Barbell Row", group: "Back", target: "Middle back", equipment: "Barbell", image: "barbell-row",
    steps: [
      "Hold the bar, bend your knees slightly and lean forward with a flat back.",
      "Pull the bar to your stomach, elbows close to your body.",
      "Squeeze your back, then lower the bar slowly.",
    ],
  },
  {
    name: "Pull-ups", group: "Back", target: "Lats (back width)", equipment: "Bodyweight", image: "pull-ups",
    weightHint: FULL_BODYWEIGHT,
    steps: [
      "Hang from the bar with palms facing away, hands wider than your shoulders.",
      "Pull your elbows down until your chin is over the bar.",
      "Lower yourself slowly until your arms are straight.",
    ],
  },
  {
    name: "Lat Pulldown", group: "Back", target: "Lats (back width)", equipment: "Cable", image: "lat-pulldown",
    steps: [
      "Sit with your thighs under the pad and take a wide grip on the bar.",
      "Pull the bar down to your upper chest, leading with your elbows.",
      "Let it rise slowly until your arms are straight.",
    ],
  },
  {
    name: "Seated Cable Row", group: "Back", target: "Middle back", equipment: "Cable", image: "seated-cable-row",
    steps: [
      "Sit with knees slightly bent, back straight and arms reaching forward.",
      "Pull the handle to your stomach and squeeze your shoulder blades together.",
      "Let your arms go forward slowly without rounding your back.",
    ],
  },
  {
    name: "One-Arm Dumbbell Row", group: "Back", target: "Middle back", equipment: "Dumbbell", image: "one-arm-dumbbell-row",
    steps: [
      "Put one knee and one hand on a bench and keep your back flat.",
      "Pull the dumbbell up to the side of your waist.",
      "Lower it slowly. Finish the set, then change sides.",
    ],
  },
  {
    name: "Straight-Arm Pulldown", group: "Back", target: "Lats (back width)", equipment: "Cable", image: "straight-arm-pulldown",
    steps: [
      "Stand facing a high pulley and hold the bar with arms out in front.",
      "Keep your arms almost straight and push the bar down to your thighs.",
      "Let it come back up slowly to shoulder height.",
    ],
  },
  {
    name: "Back Extension", group: "Back", target: "Lower back", equipment: "Bodyweight", image: "back-extension",
    weightHint: "Enter about half of your bodyweight, plus any added weight.",
    steps: [
      "Lock your feet in with the pad just below your hips, body straight.",
      "Bend forward at the hips, keeping your back flat.",
      "Come back up until your body is straight. Do not lean back further.",
    ],
  },

  // Shoulders
  {
    name: "Overhead Press", group: "Shoulders", target: "Front shoulders", equipment: "Barbell", image: "overhead-press",
    steps: [
      "Stand with the bar at your upper chest, hands just outside your shoulders.",
      "Tighten your stomach and push the bar straight overhead.",
      "Lower it slowly back to your upper chest.",
    ],
  },
  {
    name: "Dumbbell Shoulder Press", group: "Shoulders", target: "Front shoulders", equipment: "Dumbbells", image: "dumbbell-shoulder-press",
    steps: [
      "Sit with your back supported and the dumbbells at shoulder height.",
      "Push both dumbbells up until your arms are straight.",
      "Lower them slowly back to your shoulders.",
    ],
  },
  {
    name: "Arnold Press", group: "Shoulders", target: "Front and side shoulders", equipment: "Dumbbells", image: "arnold-press",
    steps: [
      "Hold the dumbbells in front of your shoulders with palms facing you.",
      "Push up while turning your palms to face forward.",
      "Turn your palms back as you lower the dumbbells.",
    ],
  },
  {
    name: "Lateral Raise", group: "Shoulders", target: "Side shoulders", equipment: "Dumbbells", image: "lateral-raise",
    steps: [
      "Stand with the dumbbells at your sides and elbows slightly bent.",
      "Raise your arms out to the sides up to shoulder height.",
      "Lower them slowly. Do not swing your body.",
    ],
  },
  {
    name: "Front Raise", group: "Shoulders", target: "Front shoulders", equipment: "Dumbbells", image: "front-raise",
    steps: [
      "Stand with the dumbbells in front of your thighs, palms facing you.",
      "Raise your arms in front of you to just above shoulder height.",
      "Lower them slowly without leaning back.",
    ],
  },
  {
    name: "Rear Delt Raise", group: "Shoulders", target: "Rear shoulders", equipment: "Dumbbells", image: "rear-delt-raise",
    steps: [
      "Sit on the end of a bench and lean forward with a flat back.",
      "Raise the dumbbells out to the sides with elbows slightly bent.",
      "Lower them slowly until they are under you again.",
    ],
  },
  {
    name: "Face Pull", group: "Shoulders", target: "Rear shoulders", equipment: "Cable", image: "face-pull",
    steps: [
      "Set a rope at face height, hold both ends and step back.",
      "Pull the rope towards your face, moving your hands apart.",
      "Squeeze your shoulder blades, then straighten your arms slowly.",
    ],
  },
  {
    name: "Barbell Shrug", group: "Shoulders", target: "Traps (neck to shoulder)", equipment: "Barbell", image: "barbell-shrug",
    steps: [
      "Stand tall and hold the bar in front of your thighs.",
      "Lift your shoulders straight up towards your ears.",
      "Hold for a second, then lower slowly. Do not roll your shoulders.",
    ],
  },

  // Arms
  {
    name: "Barbell Curl", group: "Arms", target: "Biceps", equipment: "Barbell", image: "barbell-curl",
    steps: [
      "Stand holding the bar with palms facing forward and elbows at your sides.",
      "Curl the bar up to your shoulders without moving your elbows.",
      "Lower it slowly until your arms are straight.",
    ],
  },
  {
    name: "Dumbbell Curl", group: "Arms", target: "Biceps", equipment: "Dumbbells", image: "dumbbell-curl",
    steps: [
      "Stand with a dumbbell in each hand and elbows at your sides.",
      "Curl up, turning your palms towards your shoulders.",
      "Lower slowly. Do not swing your body.",
    ],
  },
  {
    name: "Hammer Curl", group: "Arms", target: "Biceps and forearms", equipment: "Dumbbells", image: "hammer-curl",
    steps: [
      "Hold the dumbbells at your sides with palms facing each other.",
      "Curl up, keeping your palms facing each other.",
      "Lower slowly until your arms are straight.",
    ],
  },
  {
    name: "Preacher Curl", group: "Arms", target: "Biceps", equipment: "Barbell", image: "preacher-curl",
    steps: [
      "Sit with the backs of your upper arms flat on the pad.",
      "Curl the bar up towards your shoulders.",
      "Lower it slowly until your arms are almost straight.",
    ],
  },
  {
    name: "Triceps Pushdown", group: "Arms", target: "Triceps", equipment: "Cable", image: "triceps-pushdown",
    steps: [
      "Hold the rope at a high pulley with elbows tight to your sides.",
      "Push down until your arms are straight.",
      "Let your hands rise slowly without moving your elbows.",
    ],
  },
  {
    name: "Overhead Triceps Extension", group: "Arms", target: "Triceps", equipment: "Dumbbell", image: "overhead-triceps-extension",
    steps: [
      "Hold one dumbbell overhead with both hands.",
      "Bend your elbows and lower it behind your head.",
      "Straighten your arms, keeping your elbows pointing forward.",
    ],
  },
  {
    name: "Close-Grip Bench Press", group: "Arms", target: "Triceps", equipment: "Barbell", image: "close-grip-bench-press",
    steps: [
      "Lie on a flat bench and grip the bar at shoulder width.",
      "Lower the bar to your chest with elbows close to your body.",
      "Push up until your arms are straight.",
    ],
  },
  {
    name: "Triceps Dips", group: "Arms", target: "Triceps", equipment: "Bodyweight", image: "triceps-dips",
    weightHint: FULL_BODYWEIGHT,
    steps: [
      "Hold yourself up on the bars with straight arms and an upright body.",
      "Lower yourself until your elbows are bent to about 90 degrees.",
      "Push back up, keeping your elbows close to your body.",
    ],
  },

  // Legs
  {
    name: "Squat", group: "Legs", target: "Front thighs and glutes", equipment: "Barbell", image: "squat",
    steps: [
      "Rest the bar on your upper back, feet about shoulder width apart.",
      "Sit down and back until your thighs are about level with the floor.",
      "Push through your whole foot to stand up, keeping your chest up.",
    ],
  },
  {
    name: "Leg Press", group: "Legs", target: "Front thighs and glutes", equipment: "Machine", image: "leg-press",
    steps: [
      "Sit with your back flat on the pad and feet shoulder width apart.",
      "Lower the platform until your knees are bent to about 90 degrees.",
      "Push back up without locking your knees.",
    ],
  },
  {
    name: "Dumbbell Lunges", group: "Legs", target: "Front thighs and glutes", equipment: "Dumbbells", image: "dumbbell-lunges",
    steps: [
      "Stand tall with a dumbbell in each hand.",
      "Step forward and lower until your back knee almost touches the floor.",
      "Push through your front foot to stand up, then change legs.",
    ],
  },
  {
    name: "Leg Extension", group: "Legs", target: "Front thighs", equipment: "Machine", image: "leg-extension",
    steps: [
      "Sit with the pad resting just above your feet.",
      "Straighten your legs and squeeze your thighs.",
      "Lower slowly without letting the weights touch down.",
    ],
  },
  {
    name: "Romanian Deadlift", group: "Legs", target: "Back thighs", equipment: "Barbell", image: "romanian-deadlift",
    steps: [
      "Stand holding the bar, with your knees slightly bent.",
      "Push your hips back and lower the bar close to your legs with a flat back.",
      "When you feel a stretch behind your thighs, push your hips forward to stand.",
    ],
  },
  {
    name: "Leg Curl", group: "Legs", target: "Back thighs", equipment: "Machine", image: "leg-curl",
    steps: [
      "Lie face down with the pad just above your heels.",
      "Curl your heels up towards your glutes.",
      "Lower slowly until your legs are almost straight.",
    ],
  },
  {
    name: "Hip Thrust", group: "Legs", target: "Glutes", equipment: "Barbell", image: "hip-thrust",
    steps: [
      "Rest your upper back on a bench with the bar across your hips.",
      "Push through your heels and lift your hips until your body is level.",
      "Squeeze your glutes, then lower slowly.",
    ],
  },
  {
    name: "Seated Calf Raise", group: "Legs", target: "Calves", equipment: "Machine", image: "seated-calf-raise",
    steps: [
      "Sit with the pad on your thighs and the balls of your feet on the step.",
      "Let your heels drop until you feel a stretch.",
      "Push up onto your toes, hold for a second, then lower.",
    ],
  },

  // Core
  {
    name: "Crunches", group: "Core", target: "Upper abs", equipment: "Bodyweight", image: "crunches",
    weightHint: CORE_WEIGHT,
    steps: [
      "Lie on your back with knees bent and hands lightly beside your head.",
      "Curl your shoulders off the floor, keeping your lower back down.",
      "Lower slowly. Do not pull on your neck.",
    ],
  },
  {
    name: "Cable Crunch", group: "Core", target: "Upper abs", equipment: "Cable", image: "cable-crunch",
    steps: [
      "Kneel below a high pulley and hold the rope beside your head.",
      "Curl down, bringing your elbows towards your thighs.",
      "Come back up slowly, moving only your upper body.",
    ],
  },
  {
    name: "Reverse Crunch", group: "Core", target: "Lower abs", equipment: "Bodyweight", image: "reverse-crunch",
    weightHint: CORE_WEIGHT,
    steps: [
      "Lie on your back with arms at your sides and knees bent above your hips.",
      "Curl your hips off the floor, bringing your knees towards your chest.",
      "Lower your hips slowly.",
    ],
  },
  {
    name: "Lying Leg Raise", group: "Core", target: "Lower abs", equipment: "Bodyweight", image: "lying-leg-raise",
    weightHint: CORE_WEIGHT,
    steps: [
      "Lie on a bench with your legs straight out and hold on beside you.",
      "Raise your legs until they point at the ceiling.",
      "Lower them slowly, keeping your lower back on the bench.",
    ],
  },
  {
    name: "Hanging Leg Raise", group: "Core", target: "Lower abs", equipment: "Bodyweight", image: "hanging-leg-raise",
    weightHint: CORE_WEIGHT,
    steps: [
      "Hang from a bar with straight arms.",
      "Raise your legs until your thighs are level with the floor.",
      "Lower them slowly without swinging.",
    ],
  },
  {
    name: "Russian Twist", group: "Core", target: "Side abs", equipment: "Bodyweight", image: "russian-twist",
    weightHint: CORE_WEIGHT,
    steps: [
      "Sit with knees bent and lean back a little, arms out in front.",
      "Turn your upper body to one side.",
      "Turn to the other side. Move slowly and keep your back straight.",
    ],
  },
  {
    name: "Dead Bug", group: "Core", target: "Deep core", equipment: "Bodyweight", image: "dead-bug",
    weightHint: CORE_WEIGHT,
    steps: [
      "Lie on your back with arms straight up and knees bent above your hips.",
      "Straighten one leg until it is just above the floor, lower back pressed down.",
      "Bring it back and change legs.",
    ],
  },
];

export function findExercise(name: string): Exercise | undefined {
  return EXERCISES.find((e) => e.name === name);
}
