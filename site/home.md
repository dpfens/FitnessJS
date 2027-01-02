<p class="fjs-hero">
  <img class="fjs-logo-light" src="logo.svg" alt="FitnessJS" width="360">
  <img class="fjs-logo-dark" src="logo-dark.svg" alt="FitnessJS" width="360">
</p>

**Exercise physiology equations for JavaScript and TypeScript.** Estimate heart
rate, strength, body composition and race performance from basic health data,
without tracking down the formulas yourself.

<p class="fjs-cta"><a href="https://dougfenstermacher.com/FitnessJS/profile/index.html">Turn one race result into your running profile →</a></p>

**Tools for coaches and athletes, no code needed:**
<a href="https://dougfenstermacher.com/FitnessJS/tools/strength/index.html">one rep max and training loads</a> ·
<a href="https://dougfenstermacher.com/FitnessJS/tools/energy/index.html">calorie needs</a> ·
<a href="https://dougfenstermacher.com/FitnessJS/tools/cardio-performance/index.html">race and swim time predictor</a>

## Try it

```typescript
import { cardiovascular, composition, strength } from 'fitnessjs';

// Maximum heart rate at age 40 (beats per minute)
new cardiovascular.cardiac.Gellish().predict(40); // 179

// Body mass index from height (m) and weight (kg)
new composition.indices.BmiStrategy().calculate({ height: 1.75, weight: 70 }); // ≈ 22.86

// One-rep max (kg) from 8 reps at 100 kg
new strength.Epley().estimate1RM(100, 8); // ≈ 126.4
```

## What do you want to work out?

<div class="fjs-cards">

- <img src="icons/heart.svg" alt="" width="40" height="40"> {@link cardiovascular.cardiac | Heart rate} <span>Maximum and training heart rates</span>
- <img src="icons/energy.svg" alt="" width="40" height="40"> {@link cardiovascular.energy | Energy} <span>Resting and daily expenditure</span>
- <img src="icons/composition.svg" alt="" width="40" height="40"> {@link composition | Body composition} <span>Body fat, BMI and ideal weight</span>
- <img src="icons/strength.svg" alt="" width="40" height="40"> {@link strength | Strength} <span>One-rep max and jump tests</span>
- <img src="icons/race.svg" alt="" width="40" height="40"> {@link models | Race prediction} <span>Race times from a past result</span>
- <img src="icons/pace.svg" alt="" width="40" height="40"> {@link sport | Sport} <span>Running paces and grading</span>
- <img src="icons/activity.svg" alt="" width="40" height="40"> {@link mets | Activities} <span>Intensity in METs</span>
- <img src="icons/body.svg" alt="" width="40" height="40"> {@link anthropometry | Anthropometry} <span>Body measurements</span>
- <img src="icons/convert.svg" alt="" width="40" height="40"> {@link conversion | Conversion} <span>Switch between units</span>

</div>

## Not medical advice

FitnessJS implements published equations that describe **averages in particular
groups of people**. A result for one person can be far off. It is not medical
advice and is not for diagnosis, treatment or dosing. Talk to a qualified
professional before maximal exercise testing, a new training program or a major
diet change, especially if you are pregnant, injured or have a health condition.
Formula pages say who was studied and mark anything not checked against its
original source as **Unverified**.

## Install

FitnessJS is not on the npm registry, so install it from GitHub:

```bash
npm install git+https://github.com/dpfens/fitnessjs.git#v4.0.0
```

ESM, CommonJS and UMD builds are included, with type definitions. For script tag
and source builds, see the [README](https://github.com/dpfens/FitnessJS#installing).
