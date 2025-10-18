# Kiro Configuration

Configuration files for Kiro AI assistant, including steering guidelines and feature specifications.

## Steering

Steering files provide best practices and guidelines that automatically guide Kiro's behavior across all interactions.

### Active Guidelines

- **aws-cli-best-practices.md** - AWS CLI usage, pager behavior, MCP integration
- **development-standards.md** - Code quality, dependency management, documentation
- **git-best-practices.md** - Commit messages, branching, repository management
- **mcp-best-practices.md** - Model Context Protocol configuration and usage
- **python-best-practices.md** - Python code style, testing, performance
- **react-best-practices.md** - React components, state management, accessibility
- **security-best-practices.md** - Code security, data protection, infrastructure
- **testing-best-practices.md** - Test execution, frameworks, CI/CD
- **typescript-best-practices.md** - TypeScript style, type safety, error handling

## Specs

Feature specifications organized by the three main product features:

### 🔍 Brand Analysis

AI-powered brand monitoring and competitive analysis

- **enhanced-brand-analysis** - Core analysis with topic focus
- **competitive-analysis-enhancement** - Competitive intelligence
- **question-generation-api** - AI question generation

### 📊 Dashboard

Comprehensive brand monitoring and analytics visualization

- **brand-monitoring-platform** - Real-time tracking and reporting

### 👥 User Management

Authentication, authorization, and role-based access control

- **role-based-access-control** - Admin/client RBAC system

## Hooks

Agent hooks enable automated Kiro executions triggered by IDE events or manual actions.

### Common Use Cases

- **Auto-test**: Run tests when code files are saved
- **Translation sync**: Update language files when strings change
- **Code review**: Manual spell-check and grammar fixes for documentation

### Management

- View/create hooks via Explorer → Agent Hooks section
- Use Command Palette → "Open Kiro Hook UI" for hook builder
- Hooks execute automatically on configured events or manual triggers

## Directory Structure

```
.kiro/
├── README.md                 # This file
├── hooks/                    # Agent hooks (automated executions)
├── specs/                    # Feature specifications organized by main features
│   ├── brand-analysis/       # Brand Analysis feature specs
│   │   ├── enhanced-brand-analysis/
│   │   ├── competitive-analysis-enhancement/
│   │   └── question-generation-api/
│   ├── dashboard/            # Dashboard feature specs
│   │   └── brand-monitoring-platform/
│   └── user-management/      # User Management feature specs
│       └── role-based-access-control/
└── steering/                 # Best practices and guidelines
    ├── aws-cli-best-practices.md
    ├── development-standards.md
    ├── git-best-practices.md
    ├── mcp-best-practices.md
    ├── python-best-practices.md
    ├── react-best-practices.md
    ├── security-best-practices.md
    ├── testing-best-practices.md
    └── typescript-best-practices.md
```

## Usage

- **Steering**: Automatically applied to all Kiro interactions for consistent development practices
- **Specs**: Complete documentation of implemented features with requirements, design, and tasks
- **File References**: Use `#[[file:<relative_file_name>]]` syntax to reference project files
- **Updates**: Changes to steering files take effect immediately
