import type { Post } from '../types'

export const posts: Post[] = [
  {
    slug: 'feature-flags-in-spring-boot-using-aop',
    title: 'Feature Flags in Spring Boot using Aspect-Oriented Programming',
    platform: 'DEV.to',
    date: 'Technical Article',
    readTime: '6 min read',
    tags: ['Java', 'Spring Boot', 'AOP', 'Architecture'],
    url: 'https://dev.to/saarthak08/feature-flags-in-spring-boot-using-aspect-oriented-programming-5a66',
    excerpt:
      'Learn how to decouple feature toggle logic from core business code in Spring Boot by treating feature flags as a cross-cutting concern with custom annotations, validators, and @Around advice.',
    highlights: [
      'Avoids cluttering services and controllers with nested if/else toggle checks.',
      'Defines a clean FeatureFlagValidator interface with variable arguments for flexible rules.',
      'Binds toggle configuration via external properties (application.properties / application.yml).',
      'Uses custom annotations paired with Spring @Aspect around-advice to guard methods and endpoints.',
    ],
    snippet: `public interface FeatureFlagValidator {
    boolean validate(Object... args);
}`,
  },
]
