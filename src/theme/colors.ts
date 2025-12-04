// Glass-optimized color palette for a stunning dark glassmorphism theme

export const colors = {
    // Background gradients - deep, rich purples and blues
    backgroundGradient: {
        start: '#0D0D1A',
        middle: '#1A0D2E',
        end: '#0D1A2E',
    },

    // Floating orb colors for liquid glass effect
    orbs: {
        purple: 'rgba(139, 92, 246, 0.4)',
        blue: 'rgba(59, 130, 246, 0.35)',
        pink: 'rgba(236, 72, 153, 0.3)',
        cyan: 'rgba(34, 211, 238, 0.25)',
    },

    // Glass card styling
    glass: {
        background: 'rgba(255, 255, 255, 0.08)',
        backgroundHover: 'rgba(255, 255, 255, 0.12)',
        border: 'rgba(255, 255, 255, 0.15)',
        borderLight: 'rgba(255, 255, 255, 0.25)',
    },

    // Text colors
    text: {
        primary: '#FFFFFF',
        secondary: 'rgba(255, 255, 255, 0.7)',
        tertiary: 'rgba(255, 255, 255, 0.5)',
        muted: 'rgba(255, 255, 255, 0.35)',
    },

    // Priority colors with glow
    priority: {
        high: {
            main: '#EF4444',
            glow: 'rgba(239, 68, 68, 0.4)',
        },
        medium: {
            main: '#F59E0B',
            glow: 'rgba(245, 158, 11, 0.4)',
        },
        low: {
            main: '#22C55E',
            glow: 'rgba(34, 197, 94, 0.4)',
        },
    },

    // Category colors
    categories: {
        work: '#8B5CF6',
        personal: '#EC4899',
        shopping: '#F59E0B',
        health: '#22C55E',
        study: '#3B82F6',
        other: '#6B7280',
    },

    // Accent colors
    accent: {
        primary: '#8B5CF6',
        primaryGlow: 'rgba(139, 92, 246, 0.5)',
        secondary: '#EC4899',
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
    },

    // Status
    completed: {
        text: 'rgba(255, 255, 255, 0.4)',
        background: 'rgba(34, 197, 94, 0.15)',
        border: 'rgba(34, 197, 94, 0.3)',
    },
};

// Blur intensity levels
export const blurIntensity = {
    light: 20,
    medium: 40,
    heavy: 60,
};

// Shadow/glow styles
export const shadows = {
    glow: {
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 10,
    },
    soft: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
};

// Animation timings
export const timing = {
    fast: 150,
    normal: 250,
    slow: 400,
    spring: { damping: 15, stiffness: 150 },
};
