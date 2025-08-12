# Dark Theme Implementation Guide

## Overview

This document explains how the dark theme system works in the PG-Shop project. The dark theme implementation follows a modern CSS-in-JS approach using CSS custom properties (variables) and context-based state management.

## Architecture

### 1. Theme Context System

The theme system is built around React Context for state management:

**File: `src/context/ThemeContext.tsx`**

```tsx
export type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Get initial theme from localStorage or default to 'light'
  const [theme, setThemeState] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    return savedTheme || 'light';
  });

  // Apply theme to document root and save to localStorage
  useEffect(() => {
    const root = document.documentElement;
    
    // Remove previous theme classes
    root.classList.remove('light-theme', 'dark-theme');
    
    // Add current theme class
    root.classList.add(`${theme}-theme`);
    
    // Save to localStorage
    localStorage.setItem('theme', theme);
    
    // Set data attribute for CSS targeting
    root.setAttribute('data-theme', theme);
  }, [theme]);
};
```

**Key Features:**
- Persists theme preference in localStorage
- Applies theme classes to document root
- Provides theme state and toggle functions to components

### 2. CSS Variable System

The CSS variable system is defined in `src/styles/global.css` and uses a semantic naming convention:

#### Base Color Palette
```css
:root {
  /* Brand Colors */
  --color-primary: #18534b;           /* Main brand color */
  --color-primary-light: #819570;     /* Lighter variant */
  --color-primary-lighter: #eaf6ec;   /* Lightest variant */
  --color-accent: #a67519;            /* Golden accent color */
  --color-accent-light: #d4a574;      /* Light golden */
  --color-accent-lighter: #f5ead5;    /* Lightest golden */
  
  /* System Colors */
  --color-success: #10b981;
  --color-error: #dc3545;
  --color-warning: #ed602d;
  --color-info: #3b82f6;
}
```

#### Light Theme Variables
```css
:root,
.light-theme {
  /* Backgrounds */
  --custom-bg-primary: #ffffff;       /* Main background */
  --bg-secondary: #f8f9fa;            /* Secondary background */
  --bg-tertiary: #ffffff;             /* Card/component background */
  
  /* Text Colors */
  --custom-text-primary: #212529;     /* Primary text */
  --text-secondary: #6c757d;          /* Secondary text */
  --text-muted: #adb5bd;              /* Muted text */
  
  /* Borders */
  --border-primary: #dee2e6;          /* Primary borders */
  --border-secondary: #e9ecef;        /* Secondary borders */
  
  /* Interactive States */
  --surface-hover: #f8f9fa;           /* Hover states */
  --surface-active: #e9ecef;          /* Active states */
}
```

#### Dark Theme Variables
```css
.dark-theme {
  /* Backgrounds - Deep dark palette */
  --custom-bg-primary: #0f1419;       /* Main background - deep dark */
  --bg-secondary: #1a1f26;            /* Secondary background - slightly lighter */
  --bg-tertiary: #232931;             /* Card/component background - elevated */
  
  /* Text Colors - High contrast for readability */
  --custom-text-primary: #f7fafc;     /* Primary text - near white */
  --text-secondary: #cbd5e0;          /* Secondary text - light gray */
  --text-muted: #f7fafc;              /* Muted text - medium gray */
  
  /* Borders - Subtle but visible */
  --border-primary: #4a5568;          /* Primary borders */
  --border-secondary: #2d3748;        /* Secondary borders */
  
  /* Interactive States */
  --surface-hover: #2d3748;           /* Hover states */
  --surface-active: #4a5568;          /* Active states */
  
  /* Enhanced Shadows for Dark Theme */
  --shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.5);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.6), 0 2px 4px -1px rgba(0, 0, 0, 0.3);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.6), 0 4px 6px -2px rgba(0, 0, 0, 0.3);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.7), 0 10px 10px -5px rgba(0, 0, 0, 0.4);
}
```

## Theme-Specific Component Styling

### Basic Component Theming

All components use CSS variables that automatically adapt to the theme:

```css
/* Base button styles */
.btn-primary,
.login-button {
  background-color: var(--color-primary) !important;
  border-color: var(--color-primary) !important;
  color: var(--white-color) !important;
}

.btn-primary:hover,
.login-button:hover {
  background-color: var(--color-primary-light) !important;
  border-color: var(--color-primary-light) !important;
}
```

### Dark Theme Overrides

For specific dark theme styling, use the `.dark-theme` class prefix:

```css
/* Dark theme button overrides */
.dark-theme .btn-primary,
.dark-theme .login-button {
  background-color: var(--color-accent) !important;
  border-color: var(--color-accent) !important;
}

.dark-theme .btn-primary:hover,
.dark-theme .login-button:hover {
  background-color: var(--color-accent-light) !important;
  border-color: var(--color-accent-light) !important;
}
```

### Example: `.dark-theme .btn-primary:hover`

This specific selector you mentioned works as follows:

1. **`.dark-theme`** - Targets elements when the dark theme is active
2. **`.btn-primary:hover`** - Targets primary buttons in hover state
3. **Specificity** - The combined selector has higher specificity than base styles
4. **Variables** - Uses `var(--color-accent-light)` which resolves to `#d4a574` in dark theme

```css
.dark-theme .btn-primary:hover {
  background-color: var(--color-accent-light) !important;
  border-color: var(--color-accent-light) !important;
}
```

## Theme Toggle Component

### Component Structure

**File: `src/components/ui/ThemeToggle.tsx`**

```tsx
interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ 
  className = '', 
  showLabel = false,
  size = 'md'
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`theme-toggle ${sizeClasses[size]} ${className}`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <span className="theme-toggle-icon">
        {theme === 'light' ? (
          // Moon icon for dark mode trigger
          <svg>...</svg>
        ) : (
          // Sun icon for light mode trigger
          <svg>...</svg>
        )}
      </span>
      // {showLabel && (
      //   <span className="theme-toggle-label">
      //     {theme === 'light' ? 'Dark' : 'Light'}
      //   </span>
      // )}
    </button>
  );
};
```

### Toggle Styling

```css
.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  border: 2px solid var(--border-primary);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all 0.3s ease;
}

.theme-toggle:hover {
  background: var(--surface-hover);
  border-color: var(--color-primary-light);
  transform: scale(1.05);
}

/* Dark theme specific adjustments */
.dark-theme .theme-toggle {
  background: var(--bg-tertiary);
  border-color: var(--border-primary);
}

.dark-theme .theme-toggle-icon {
  color: var(--color-accent);
}
```

## Implementation Guide

### Step 1: Wrap Your App with ThemeProvider

```tsx
// main.tsx or App.tsx
import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <YourAppComponents />
    </ThemeProvider>
  );
}
```

### Step 2: Add Theme Toggle Components

```tsx
import ThemeToggle from './components/ui/ThemeToggle';

// In your header or navigation
<ThemeToggle size="md" showLabel={true} />
```

### Step 3: Style Components for Dark Theme

#### Method 1: Using CSS Variables (Recommended)
```css
.my-component {
  background-color: var(--bg-tertiary);
  color: var(--custom-text-primary);
  border-color: var(--border-primary);
}
```

#### Method 2: Dark Theme Specific Overrides
```css
.my-component {
  background-color: white;
  color: black;
}

.dark-theme .my-component {
  background-color: var(--bg-tertiary);
  color: var(--custom-text-primary);
}
```

### Step 4: Handle Complex Components

For components that need theme-aware logic:

```tsx
import { useTheme } from '../context/ThemeContext';

const MyComponent = () => {
  const { theme } = useTheme();
  
  return (
    <div className={`my-component ${theme === 'dark' ? 'dark-variant' : ''}`}>
      {/* Component content */}
    </div>
  );
};
```

## Best Practices

### 1. Variable Naming Convention

- Use semantic names: `--custom-text-primary` instead of `--text-black`
- Follow the established pattern: `--bg-*`, `--text-*`, `--border-*`
- Use descriptive suffixes: `-primary`, `-secondary`, `-light`, `-dark`

### 2. Consistent Color Application

```css
/* Good: Uses semantic variables */
.card {
  background-color: var(--bg-tertiary);
  color: var(--custom-text-primary);
  border: 1px solid var(--border-primary);
}

/* Avoid: Hard-coded colors */
.card {
  background-color: #ffffff;
  color: #000000;
  border: 1px solid #e0e0e0;
}
```

### 3. Theme-Specific Overrides

Only use `.dark-theme` prefixes when you need different styling beyond color variables:

```css
/* Use variables for simple color changes */
.button {
  background-color: var(--color-primary);
}

/* Use dark-theme prefix for complex changes */
.dark-theme .special-component {
  box-shadow: var(--shadow-lg);
  backdrop-filter: blur(10px);
}
```

### 4. Accessibility Considerations

- Ensure sufficient contrast ratios in both themes
- Test with screen readers
- Provide clear visual feedback for theme changes
- Respect user's system preference (prefers-color-scheme)

### 5. Performance Optimization

- Use CSS variables for better performance than JavaScript theme switching
- Minimize the use of `!important` declarations
- Group theme-related styles together in stylesheets

## Color Palette Reference

### Light Theme Colors
| Variable | Value | Usage |
|----------|-------|-------|
| `--custom-bg-primary` | #ffffff | Main backgrounds |
| `--bg-secondary` | #f8f9fa | Secondary backgrounds |
| `--bg-tertiary` | #ffffff | Card backgrounds |
| `--custom-text-primary` | #212529 | Primary text |
| `--text-secondary` | #6c757d | Secondary text |
| `--border-primary` | #dee2e6 | Primary borders |

### Dark Theme Colors
| Variable | Value | Usage |
|----------|-------|-------|
| `--custom-bg-primary` | #0f1419 | Main backgrounds |
| `--bg-secondary` | #1a1f26 | Secondary backgrounds |
| `--bg-tertiary` | #232931 | Card backgrounds |
| `--custom-text-primary` | #f7fafc | Primary text |
| `--text-secondary` | #cbd5e0 | Secondary text |
| `--border-primary` | #4a5568 | Primary borders |

### Brand Colors (Both Themes)
| Variable | Light Value | Dark Value | Usage |
|----------|-------------|------------|-------|
| `--color-primary` | #18534b | #18534b | Primary actions (light) |
| `--color-accent` | #a67519 | #a67519 | Primary actions (dark) |
| `--color-accent-light` | #d4a574 | #d4a574 | Hover states (dark) |

## Troubleshooting

### Common Issues

1. **Styles not applying in dark theme**
   - Check if CSS variables are properly defined in `.dark-theme` scope
   - Verify variable names match exactly
   - Ensure sufficient CSS specificity

2. **Theme not persisting on page reload**
   - Verify localStorage is working
   - Check if ThemeProvider is wrapping the entire app
   - Ensure useEffect is properly setting theme classes

3. **Transition effects not smooth**
   - Add transition properties to affected elements:
   ```css
   * {
     transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
   }
   ```

4. **Components not updating theme**
   - Verify component is within ThemeProvider scope
   - Check if useTheme hook is properly imported and used
   - Ensure CSS variables are being used instead of hard-coded colors

### Debug Tips

1. **Inspect CSS variables in DevTools:**
   ```css
   :root {
     /* Check computed values in DevTools */
   }
   ```

2. **Add theme indicator:**
   ```tsx
   const { theme } = useTheme();
   console.log('Current theme:', theme);
   ```

3. **Verify theme class application:**
   ```javascript
   // Check in browser console
   document.documentElement.classList;
   document.documentElement.getAttribute('data-theme');
   ```

## Extending the Theme System

### Adding New Color Variables

1. Define in base palette:
```css
:root {
  --color-new: #123456;
}
```

2. Map to semantic variables:
```css
:root, .light-theme {
  --my-component-bg: var(--color-new);
}

.dark-theme {
  --my-component-bg: var(--color-accent);
}
```

3. Use in components:
```css
.my-component {
  background-color: var(--my-component-bg);
}
```

### Adding Theme Variants

You can extend beyond light/dark themes:

```tsx
export type Theme = 'light' | 'dark' | 'high-contrast' | 'sepia';
```

```css
.high-contrast-theme {
  --custom-bg-primary: #000000;
  --custom-text-primary: #ffffff;
  /* ... */
}

.sepia-theme {
  --custom-bg-primary: #f4f1e8;
  --custom-text-primary: #5c4b37;
  /* ... */
}
```

This completes the comprehensive guide for the dark theme implementation in your PG-Shop project.
