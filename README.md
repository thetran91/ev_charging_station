# EV Charging Station Planner - VinFast Fleet

A production-ready Next.js web application for calculating EV charging station requirements for a mixed VinFast fleet on a university campus.

## Features

- Calculate charging station requirements based on fleet composition
- Support for all VinFast EV models (VF3, VF5, VF6, VF7, VF8, VF9)
- Flexible SOC (State of Charge) configuration (common or per-model)
- Energy consumption calculations
- Charger requirements estimation
- Power limit validation
- Economics analysis (cost, revenue, profit)

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
```

### Production

```bash
npm start
```

## Deployment to Vercel

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Import your repository in [Vercel](https://vercel.com)
3. Vercel will automatically detect Next.js and configure the build settings
4. Deploy!

The app is ready for production deployment with no additional configuration needed.

## Project Structure

```
├── app/
│   ├── components/          # Reusable UI components
│   │   ├── InputCard.tsx
│   │   ├── SummaryCards.tsx
│   │   ├── ResultsTable.tsx
│   │   └── EconomicsSection.tsx
│   ├── utils/               # Utility functions
│   │   ├── calculations.ts  # Core calculation logic
│   │   └── format.ts        # Number/currency formatting
│   ├── types.ts             # TypeScript types and constants
│   ├── page.tsx             # Main page component
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.mjs
```

## Usage

1. **Configure Fleet**: Enter the number of vehicles for each VinFast model
2. **Set SOC Mode**: Choose between common percentage for all models or per-model configuration
3. **Set Charging Window**: Specify available charging hours per day
4. **Enter Pricing**: Set electricity cost and charging price (VNĐ per kWh)
5. **View Results**: See summary cards, detailed table, and economics analysis

## EV Models & Specifications

| Model | Battery Capacity (kWh) |
|-------|------------------------|
| VF3   | 19                     |
| VF5   | 37                     |
| VF6   | 60                     |
| VF7   | 75                     |
| VF8   | 88                     |
| VF9   | 123                    |

**Charger**: AC Type 2, 7 kW  
**Grid Limit**: 200 kW

## License

This project is created for educational and teaching purposes.

