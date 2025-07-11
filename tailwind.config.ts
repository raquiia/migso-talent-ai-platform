import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					'50': 'hsl(var(--primary-50))',
					'100': 'hsl(var(--primary-100))',
					'200': 'hsl(var(--primary-200))',
					'300': 'hsl(var(--primary-300))',
					'400': 'hsl(var(--primary-400))',
					DEFAULT: 'hsl(var(--primary))',
					'600': 'hsl(var(--primary-600))',
					'700': 'hsl(var(--primary-700))',
					'800': 'hsl(var(--primary-800))',
					'900': 'hsl(var(--primary-900))',
					light: 'hsl(var(--primary-light))',
					dark: 'hsl(var(--primary-dark))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					'50': 'hsl(var(--secondary-50))',
					'100': 'hsl(var(--secondary-100))',
					'200': 'hsl(var(--secondary-200))',
					'300': 'hsl(var(--secondary-300))',
					'400': 'hsl(var(--secondary-400))',
					DEFAULT: 'hsl(var(--secondary))',
					'600': 'hsl(var(--secondary-600))',
					'700': 'hsl(var(--secondary-700))',
					'800': 'hsl(var(--secondary-800))',
					'900': 'hsl(var(--secondary-900))',
					light: 'hsl(var(--secondary-light))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				accent: {
					'50': 'hsl(var(--accent-50))',
					'100': 'hsl(var(--accent-100))',
					'200': 'hsl(var(--accent-200))',
					'300': 'hsl(var(--accent-300))',
					'400': 'hsl(var(--accent-400))',
					DEFAULT: 'hsl(var(--accent))',
					'600': 'hsl(var(--accent-600))',
					'700': 'hsl(var(--accent-700))',
					'800': 'hsl(var(--accent-800))',
					'900': 'hsl(var(--accent-900))',
					light: 'hsl(var(--accent-light))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					light: 'hsl(var(--success-light))',
					foreground: 'hsl(var(--success-foreground))'
				},
				info: {
					DEFAULT: 'hsl(var(--info))',
					light: 'hsl(var(--info-light))',
					foreground: 'hsl(var(--info-foreground))'
				},
				warning: {
					DEFAULT: 'hsl(var(--warning))',
					light: 'hsl(var(--warning-light))',
					foreground: 'hsl(var(--warning-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					light: 'hsl(var(--destructive-light))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			fontFamily: {
				sans: ['Inter', 'system-ui', 'sans-serif'],
				display: ['Playfair Display', 'Georgia', 'serif'],
				mono: ['Fira Code', 'Monaco', 'Menlo', 'monospace'],
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'fade-in': {
					'0%': {
						opacity: '0',
						transform: 'translateY(10px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)'
					}
				},
				'slide-up': {
					'0%': {
						opacity: '0',
						transform: 'translateY(20px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)'
					}
				},
				'slide-down': {
					'0%': {
						opacity: '0',
						transform: 'translateY(-20px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)'
					}
				},
				// Advanced particle animations
				'orbit-slow': {
					'0%': { transform: 'rotate(0deg) translateX(40px) rotate(0deg) scale(1)' },
					'50%': { transform: 'rotate(180deg) translateX(40px) rotate(-180deg) scale(1.1)' },
					'100%': { transform: 'rotate(360deg) translateX(40px) rotate(-360deg) scale(1)' }
				},
				'orbit-medium': {
					'0%': { transform: 'rotate(0deg) translateX(30px) rotate(0deg) scale(0.9)' },
					'50%': { transform: 'rotate(180deg) translateX(30px) rotate(-180deg) scale(1.2)' },
					'100%': { transform: 'rotate(360deg) translateX(30px) rotate(-360deg) scale(0.9)' }
				},
				'figure-eight-slow': {
					'0%': { transform: 'translateX(0) translateY(0) scale(1)' },
					'25%': { transform: 'translateX(20px) translateY(-15px) scale(0.8)' },
					'50%': { transform: 'translateX(0) translateY(-30px) scale(1.1)' },
					'75%': { transform: 'translateX(-20px) translateY(-15px) scale(0.9)' },
					'100%': { transform: 'translateX(0) translateY(0) scale(1)' }
				},
				'figure-eight-fast': {
					'0%': { transform: 'translateX(0) translateY(0) scale(1)' },
					'25%': { transform: 'translateX(15px) translateY(-10px) scale(1.2)' },
					'50%': { transform: 'translateX(0) translateY(-20px) scale(0.8)' },
					'75%': { transform: 'translateX(-15px) translateY(-10px) scale(1.1)' },
					'100%': { transform: 'translateX(0) translateY(0) scale(1)' }
				},
				'spiral-slow': {
					'0%': { transform: 'rotate(0deg) scale(1) translateX(0) translateY(0)' },
					'25%': { transform: 'rotate(90deg) scale(0.8) translateX(10px) translateY(-10px)' },
					'50%': { transform: 'rotate(180deg) scale(1.3) translateX(0) translateY(-20px)' },
					'75%': { transform: 'rotate(270deg) scale(0.9) translateX(-10px) translateY(-10px)' },
					'100%': { transform: 'rotate(360deg) scale(1) translateX(0) translateY(0)' }
				},
				'breathe-medium': {
					'0%': { transform: 'scale(1) rotate(0deg)', opacity: '0.6' },
					'50%': { transform: 'scale(1.4) rotate(15deg)', opacity: '0.9' },
					'100%': { transform: 'scale(1) rotate(0deg)', opacity: '0.6' }
				},
				'float-complex': {
					'0%': { transform: 'translateY(0) translateX(0) rotate(0deg) scale(1)' },
					'33%': { transform: 'translateY(-10px) translateX(8px) rotate(120deg) scale(0.9)' },
					'66%': { transform: 'translateY(5px) translateX(-8px) rotate(240deg) scale(1.1)' },
					'100%': { transform: 'translateY(0) translateX(0) rotate(360deg) scale(1)' }
				},
				'pulse-custom': {
					'0%': { transform: 'scale(1)', opacity: '0.7' },
					'25%': { transform: 'scale(1.3)', opacity: '0.5' },
					'50%': { transform: 'scale(0.8)', opacity: '1' },
					'75%': { transform: 'scale(1.1)', opacity: '0.6' },
					'100%': { transform: 'scale(1)', opacity: '0.7' }
				},
				'slide-left': {
					'0%': {
						opacity: '0',
						transform: 'translateX(20px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateX(0)'
					}
				},
				'slide-right': {
					'0%': {
						opacity: '0',
						transform: 'translateX(-20px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateX(0)'
					}
				},
				'scale-in': {
					'0%': {
						opacity: '0',
						transform: 'scale(0.95)'
					},
					'100%': {
						opacity: '1',
						transform: 'scale(1)'
					}
				},
				'scale-out': {
					'0%': {
						opacity: '1',
						transform: 'scale(1)'
					},
					'100%': {
						opacity: '0',
						transform: 'scale(0.95)'
					}
				},
				'float': {
					'0%, 100%': {
						transform: 'translateY(0px)'
					},
					'50%': {
						transform: 'translateY(-10px)'
					}
				},
				'bounce-soft': {
					'0%, 100%': {
						transform: 'translateY(-5%)',
						animationTimingFunction: 'cubic-bezier(0.8, 0, 1, 1)'
					},
					'50%': {
						transform: 'translateY(0)',
						animationTimingFunction: 'cubic-bezier(0, 0, 0.2, 1)'
					}
				},
				'shimmer': {
					'0%': {
						backgroundPosition: '-200% 0'
					},
					'100%': {
						backgroundPosition: '200% 0'
					}
				},
				'glow': {
					'0%, 100%': {
						boxShadow: '0 0 20px hsl(var(--primary) / 0.3)'
					},
					'50%': {
						boxShadow: '0 0 40px hsl(var(--primary) / 0.6), 0 0 60px hsl(var(--primary) / 0.4)'
					}
				},
				'pulse-ring': {
					'0%': {
						transform: 'scale(0.33)',
						opacity: '1'
					},
					'80%, 100%': {
						transform: 'scale(2.33)',
						opacity: '0'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.7s ease-out',
				'slide-up': 'slide-up 0.7s ease-out',
				'slide-down': 'slide-down 0.7s ease-out',
				'slide-left': 'slide-left 0.7s ease-out',
				'slide-right': 'slide-right 0.7s ease-out',
				'scale-in': 'scale-in 0.5s ease-out',
				'scale-out': 'scale-out 0.3s ease-in',
				'float': 'float 3s ease-in-out infinite',
				'bounce-soft': 'bounce-soft 2s infinite',
				'shimmer': 'shimmer 2s linear infinite',
				'glow': 'glow 2s ease-in-out infinite alternate',
				'pulse-ring': 'pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
				// Advanced particle animations
				'orbit-slow': 'orbit-slow 8s linear infinite',
				'orbit-medium': 'orbit-medium 6s ease-in-out infinite',
				'figure-eight-slow': 'figure-eight-slow 12s ease-in-out infinite',
				'figure-eight-fast': 'figure-eight-fast 4s ease-in-out infinite',
				'spiral-slow': 'spiral-slow 10s linear infinite',
				'breathe-medium': 'breathe-medium 5s ease-in-out infinite',
				'float-complex': 'float-complex 7s ease-in-out infinite',
				'pulse-custom': 'pulse-custom 3s ease-in-out infinite'
			},
			boxShadow: {
				'sm': 'var(--shadow-sm)',
				'md': 'var(--shadow-md)',
				'lg': 'var(--shadow-lg)',
				'xl': 'var(--shadow-xl)',
				'primary': 'var(--shadow-primary)',
				'accent': 'var(--shadow-accent)',
				'glow': '0 0 20px hsl(var(--primary) / 0.3)',
				'glow-lg': '0 0 40px hsl(var(--primary) / 0.4)',
				'inner-glow': 'inset 0 0 20px hsl(var(--primary) / 0.1)'
			},
			backdropBlur: {
				'xs': '2px',
			},
			backgroundImage: {
				'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
				'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
				'shimmer': 'linear-gradient(90deg, transparent, hsl(var(--primary) / 0.1), transparent)',
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
