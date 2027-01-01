<p class="fjs-hero">
  <img class="fjs-logo-light" src="logo.svg" alt="FitnessJS" width="360">
  <img class="fjs-logo-dark" src="logo-dark.svg" alt="FitnessJS" width="360">
</p>

**Exercise physiology equations for JavaScript and TypeScript.** Estimate heart
rate, strength, body composition and race performance from basic health data,
without tracking down the formulas yourself.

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

| I want to... | Look in |
| --- | --- |
| Estimate maximum and training heart rates | {@link cardiovascular | cardiovascular} |
| Estimate resting and daily energy expenditure | {@link cardiovascular | cardiovascular} |
| Estimate body fat, BMI or ideal weight | {@link composition | composition} |
| Predict a one-rep max | {@link strength | strength} |
| Predict race times from a past result | {@link models | models} |
| Plan running paces | {@link sport | sport} |
| Look up the intensity of an activity | {@link mets | mets} |
| Work with body measurements | {@link anthropometry | anthropometry} |
| Convert units | {@link conversion | conversion} |

## Install

FitnessJS is not on the npm registry, so install it from GitHub:

```bash
npm install git+https://github.com/dpfens/fitnessjs.git#v4.0.0
```

ESM, CommonJS and UMD builds are included, with type definitions. For script tag
and source builds, see the [README](https://github.com/dpfens/FitnessJS#installing).
