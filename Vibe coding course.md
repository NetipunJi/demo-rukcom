# Vibe coding course

- Context
- Token management
- Documentation
- Format
- Command
- Agent
- Task
- Hook
- Skill
- Guardrails
  - husky
- Serena

# Marketplace

- anthropics/claude-plugins-official

## Plugins

- atlassian
- context7
- elements-of-style
- figma
- git-commit-smart
- pr-review-toolkit
- code-review
- superpowers
- ralph-loop

## Code Safety & Quality Standards

### Safety First Principles

- **Verify before modify** - Always confirm file/module existence before referencing
- **Preserve existing functionality** - Never delete or overwrite without explicit instruction
- **Validate dependencies** - Confirm all imports and packages exist and are compatible
- **Context awareness** - Use available context and ask for clarification when uncertain

### Quality Assurance

- **Single responsibility** - Each function/class should have one clear purpose
- **Error handling** - Implement comprehensive error handling and logging
- **Documentation** - Include clear docstrings and inline comments for complex logic
- **Testing** - Maintain high test coverage with meaningful assertions
- **Performance** - Consider time/space complexity for operations on large datasets
- **Type Safety** - Proper TypeScript patterns (avoid `any`)

### Dependency Management

- **Never hallucinate packages** - Only use verified, existing npm/pip packages
- **Version compatibility** - Check package versions and peer dependencies
- **Security scanning** - Prefer well-maintained packages with recent updates
- **Bundle size awareness** - Consider impact on build size for frontend projects

### Context Utilization

- **Always use context** - Leverage available repository context and documentation
- **Library research** - Use context7 or similar tools for 3rd party code investigation
- **Pattern recognition** - Follow existing code patterns and conventions in the repository
- **Integration awareness** - Understand how new code fits into existing architecture

{
"hooks": {
"PostToolUse": [
{
"matcher": "Write|Edit|MultiEdit",
"hooks": [
{
"type": "command",
"command": "pnpm lint"
}
]
}
],
"Notification": [
{
"hooks": [
{
"type": "command",
"command": "say \"Claude is waiting for your input\""
}
]
}
]
}
}
