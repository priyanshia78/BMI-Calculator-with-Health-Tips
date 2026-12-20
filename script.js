/* ==========================================================================
   THE BMI FAIRGROUND — script.js
   Handles: unit toggling, BMI math, funny-category lookup, gauge animation,
   tips rendering, visit history (localStorage), confetti, and ticket printing.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------- category data ---------------- */
  // Ranges follow the standard WHO BMI bands; only the labels & tone are playful.
  const CATEGORIES = [
    {
      max: 16,
      key: "severe-thin",
      label: "Featherweight Ninja 🥷",
      desc: "You're moving so light you could dodge a thrown pie. A little extra fuel and some muscle-building would give that ninja some armor.",
      tips: [
        "Add a hearty handful of nuts, paneer, dal, or eggs to a meal — protein is your new sidekick.",
        "Try light strength training (even bodyweight squats and push-ups) to build a bit of armor.",
        "Keep meals on a regular schedule instead of skipping them on busy days.",
        "If this dip is new or unexplained, loop in a doctor — sometimes the body needs backup."
      ]
    },
    {
      max: 17,
      key: "mod-thin",
      label: "Basically a Breadstick 🥖",
      desc: "Crunchy-on-the-outside energy, but a few more layers on the inside wouldn't hurt.",
      tips: [
        "Snack smarter: banana with peanut butter beats an empty stomach.",
        "Add one extra balanced meal or hearty snack to your usual day.",
        "Mix in resistance exercise so new weight turns into strength, not just numbers.",
        "Get enough sleep — growth and recovery both happen while you're out cold."
      ]
    },
    {
      max: 18.5,
      key: "mild-thin",
      label: "Snack Break Needed 🍪",
      desc: "You're hovering just below the Goldilocks Zone — a few extra snacks with real substance could close the gap.",
      tips: [
        "Keep filling snacks nearby: trail mix, roasted chana, or a fruit-and-nut bowl.",
        "Don't skip breakfast — it sets the tone for the rest of the day's fuel stops.",
        "Add a source of protein to each meal to help build steady weight, not just filler.",
        "A quick check-up can rule out anything sneaky behind the scenes."
      ]
    },
    {
      max: 25,
      key: "goldilocks",
      label: "Goldilocks Zone 🐻",
      desc: "Not too high, not too low — this is the &ldquo;just right&rdquo; porridge bowl of BMI ranges. Keep doing what you're doing.",
      tips: [
        "Keep moving most days — a brisk walk counts, it doesn't have to be a marathon.",
        "Stay hydrated; water is the unsung hero of feeling good.",
        "Fill half your plate with vegetables and fruit most days, out of habit rather than rule.",
        "Protect your sleep schedule — it's doing more for your health than you'd think."
      ]
    },
    {
      max: 30,
      key: "overweight",
      label: "Cozy Cuddle Mode 🛋️",
      desc: "You've got a little extra cushioning — comfy, but your knees and heart might appreciate lightening the load a touch.",
      tips: [
        "Swap one sit-down scroll session a day for a short walk.",
        "Cook at home a bit more often — restaurant portions are sneaky.",
        "Add vegetables before you add anything else to your plate.",
        "Small, steady changes beat dramatic ones you can't keep up."
      ]
    },
    {
      max: 35,
      key: "obese-1",
      label: "Comfy Champion 🏆",
      desc: "You're carrying some serious comfort reserves. Time to trade a bit of couch time for movement time.",
      tips: [
        "Start with short daily walks — consistency matters more than intensity.",
        "Cut down sugary drinks first; it's often the easiest early win.",
        "Batch-cook simple, veggie-forward meals so takeout loses its convenience edge.",
        "Consider chatting with a doctor or dietitian for a plan built around your routine."
      ]
    },
    {
      max: 40,
      key: "obese-2",
      label: "Heavyweight Hero 💪",
      desc: "You're in heavyweight hero territory — strong frame, but worth teaming up with a doctor on a plan that actually fits your life.",
      tips: [
        "A doctor-guided plan will get you further, faster, than guesswork.",
        "Gentle, joint-friendly movement (swimming, walking, cycling) is a great starting point.",
        "Focus on sustainable swaps, not extreme rules you'll abandon in a week.",
        "Track how you feel, not just the scale — energy and sleep improve early."
      ]
    },
    {
      max: Infinity,
      key: "obese-3",
      label: "Ultimate Boss Level 👑",
      desc: "Final-boss stats. This range comes with real health risks, so it's worth getting a proper game plan from a doctor rather than going it alone.",
      tips: [
        "Book a check-up — a professional plan beats any generic tip list, including this one.",
        "Start small: a five-minute walk today is a genuine win.",
        "Avoid extreme or crash approaches — slow and steady is what actually sticks.",
        "Lean on people around you; support makes the climb down from boss level easier."
      ]
    }
  ];

  function getCategory(bmi) {
    return CATEGORIES.find((c) => bmi < c.max) || CATEGORIES[CATEGORIES.length - 1];
  }

  /* ---------------- daily mission one-liners ---------------- */
  const MISSIONS = [
    "Today's mission: Make the stairs your best friend. 😂",
    "Your water bottle has been waiting for attention. 😂",
    "Congratulations! You're officially cooler than your calculator. 😂",
    "Warning: Vegetables are not decorations. 😂"
  ];

  function randomMission() {
    return MISSIONS[Math.floor(Math.random() * MISSIONS.length)];
  }

  /* ---------------- broad zone badges ---------------- */
  const ZONES = {
    underweight: {
      emoji: "🌱",
      title: "Feather Mode",
      quote: "Your backpack probably weighs more than you. 😂 Time for some healthy calories!"
    },
    normal: {
      emoji: "😎",
      title: "Chill Champion",
      quote: "Look at you... secretly making BMI jealous. Keep it up! 😎"
    },
    overweight: {
      emoji: "🐻",
      title: "Cozy Mode",
      quote: "Pizza called... maybe let it go to voicemail today. 🍕😂"
    },
    obese: {
      emoji: "🦁",
      title: "Beast Mode",
      quote: "You're built like a legend. Now let's unlock the fitness DLC. 💪"
    }
  };

  function zoneFor(categoryKey) {
    if (["severe-thin", "mod-thin", "mild-thin"].includes(categoryKey)) return ZONES.underweight;
    if (categoryKey === "goldilocks") return ZONES.normal;
    if (categoryKey === "overweight") return ZONES.overweight;
    return ZONES.obese; // obese-1, obese-2, obese-3
  }

  /* ---------------- unit toggling ---------------- */
  const unitState = { height: "cm", weight: "kg" };

  document.querySelectorAll(".unit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.dataset.group; // height | weight
      const unit = btn.dataset.unit; // cm/ftin or kg/lb
      unitState[group] = unit;

      document
        .querySelectorAll(`.unit-btn[data-group="${group}"]`)
        .forEach((b) => b.classList.toggle("active", b === btn));

      document.querySelectorAll(`[data-panel^="${group}-"]`).forEach((panel) => {
        const panelUnit = panel.dataset.panel.split("-")[1];
        panel.classList.toggle("hidden", panelUnit !== unit);
      });
    });
  });

  /* ---------------- helpers ---------------- */
  const $ = (id) => document.getElementById(id);
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  function getHeightMeters() {
    if (unitState.height === "cm") {
      const cm = parseFloat($("heightCm").value);
      if (!cm || cm <= 0) return null;
      return cm / 100;
    }
    const ft = parseFloat($("heightFt").value) || 0;
    const inch = parseFloat($("heightIn").value) || 0;
    if (ft <= 0 && inch <= 0) return null;
    const totalInches = ft * 12 + inch;
    return totalInches * 0.0254;
  }

  function getWeightKg() {
    if (unitState.weight === "kg") {
      const kg = parseFloat($("weightKg").value);
      if (!kg || kg <= 0) return null;
      return kg;
    }
    const lb = parseFloat($("weightLb").value);
    if (!lb || lb <= 0) return null;
    return lb * 0.453592;
  }

  /* ---------------- confetti ---------------- */
  const CONFETTI_COLORS = ["#1F5D4A", "#F2653D", "#F4B942", "#B98DC9", "#F3EFE1"];
  function burstConfetti() {
    const layer = $("confetti-layer");
    const count = 26;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      piece.style.animationDuration = 1.6 + Math.random() * 1.2 + "s";
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 3200);
    }
  }

  function burstFeathers() {
    const layer = $("confetti-layer");
    const count = 16;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("span");
      piece.className = "feather-piece";
      piece.textContent = "🪶";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.animationDuration = 3 + Math.random() * 1.8 + "s";
      piece.style.animationDelay = Math.random() * 0.6 + "s";
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 5600);
    }
  }

  /* ---------------- history (localStorage) ---------------- */
  const HISTORY_KEY = "bmiFairgroundHistory";

  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function renderHistory() {
    const items = loadHistory();
    const list = $("historyList");
    const clearBtn = $("clearHistory");

    if (!items.length) {
      list.innerHTML = '<p class="empty-msg">No visits yet — calculate your BMI above to start a record.</p>';
      clearBtn.classList.add("hidden");
      return;
    }

    clearBtn.classList.remove("hidden");
    list.innerHTML = items
      .slice()
      .reverse()
      .map(
        (item) => `
        <div class="history-item">
          <span class="h-cat">${item.label} &middot; ${item.bmi}</span>
          <span class="h-date">${item.date}</span>
        </div>`
      )
      .join("");
  }

  $("saveBtn").addEventListener("click", () => {
    const items = loadHistory();
    items.push({
      bmi: $("bmiValue").textContent,
      label: $("categoryName").textContent,
      date: new Date().toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    });
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    renderHistory();
  });

  $("clearHistory").addEventListener("click", () => {
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
  });

  renderHistory();

  /* ---------------- print ---------------- */
  $("printBtn").addEventListener("click", () => window.print());

  /* ---------------- main calculation ---------------- */
  const GAUGE_MIN = 10;
  const GAUGE_MAX = 45;

  $("bmiForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const heightM = getHeightMeters();
    const weightKg = getWeightKg();
    const errorBox = $("formError");

    if (!heightM || !weightKg) {
      errorBox.textContent = "The booth needs both a valid height and weight before it can ring the bell.";
      errorBox.classList.remove("hidden");
      return;
    }
    errorBox.classList.add("hidden");

    const bmi = weightKg / (heightM * heightM);
    const bmiRounded = bmi.toFixed(1);
    const category = getCategory(bmi);

    // Readout
    $("bmiValue").textContent = bmiRounded;
    $("categoryName").innerHTML = category.label;
    $("categoryDesc").innerHTML = category.desc;

    // Broad zone badge (Feather / Chill / Cozy / Beast Mode)
    const zone = zoneFor(category.key);
    $("zoneBadge").innerHTML = `
      <div class="zone-title-line"><span class="zone-emoji">${zone.emoji}</span><span>${zone.title}</span></div>
      <p class="zone-quote">${zone.quote}</p>
    `;

    // Gauge needle
    const clampedBmi = clamp(bmi, GAUGE_MIN, GAUGE_MAX);
    const pct = (clampedBmi - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN);
    const needleDeg = -90 + pct * 180;
    $("gaugeNeedle").style.transform = `translateX(-50%) rotate(${needleDeg}deg)`;
    $("rangeMarker").style.left = pct * 100 + "%";

    // Bell ding for the Goldilocks Zone
    const bell = $("gaugeBell");
    bell.classList.remove("ding");
    if (category.key === "goldilocks") {
      void bell.offsetWidth; // restart animation
      bell.classList.add("ding");
    }

    // Ideal weight range (BMI 18.5–24.9 at this height), shown in the chosen weight unit
    const idealMinKg = 18.5 * heightM * heightM;
    const idealMaxKg = 24.9 * heightM * heightM;
    if (unitState.weight === "kg") {
      $("idealWeight").textContent = `${idealMinKg.toFixed(1)}–${idealMaxKg.toFixed(1)} kg`;
    } else {
      $("idealWeight").textContent = `${(idealMinKg * 2.20462).toFixed(1)}–${(idealMaxKg * 2.20462).toFixed(1)} lb`;
    }

    // BMI Prime
    $("bmiPrime").textContent = (bmi / 25).toFixed(2);

    // Tips
    $("tipsList").innerHTML = category.tips.map((t) => `<li>${t}</li>`).join("");

    // Today's Mission — a random funny one-liner
    $("missionText").textContent = randomMission();

    // Reveal sections
    $("result").classList.remove("hidden");
    $("tips").classList.remove("hidden");

    if (zone === ZONES.underweight) {
      burstFeathers();
    } else {
      burstConfetti();
    }

    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();