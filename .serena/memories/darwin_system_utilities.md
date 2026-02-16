# Darwin (macOS) System Utilities

This project is developed on macOS (Darwin). Here are system-specific commands and utilities.

## File Operations

### Listing Files

```bash
# List all files with details
ls -la

# List with human-readable sizes
ls -lh

# List directories only
ls -d */

# Tree view (if installed)
tree -L 2
```

### File Search

```bash
# Find files by name
find . -name "*.ts"

# Find files by type
find . -type f -name "package.json"

# Case-insensitive search
find . -iname "readme*"

# Find and execute
find . -name "*.log" -exec rm {} \;
```

### Content Search

```bash
# Search in files (basic)
grep -r "pattern" .

# Search with line numbers
grep -rn "pattern" .

# Case-insensitive
grep -ri "pattern" .

# Search specific file types
grep -r --include="*.ts" "pattern" .

# Exclude directories
grep -r --exclude-dir=node_modules "pattern" .
```

### File Viewing

```bash
# View entire file
cat filename

# View with line numbers
cat -n filename

# View first N lines
head -n 20 filename

# View last N lines
tail -n 20 filename

# Follow file updates
tail -f logs/app.log

# Page through file
less filename
```

## Process Management

```bash
# List all processes
ps aux

# Find Node processes
ps aux | grep node

# Find by port
lsof -i :3000

# Kill process by PID
kill [PID]
kill -9 [PID]  # Force kill

# Kill by name
pkill -f "node"

# Kill by port
kill -9 $(lsof -ti:3000)
```

## Network

```bash
# Check port availability
lsof -i :3000
netstat -an | grep 3000

# Test connection
curl http://localhost:3000
curl -X POST http://localhost:3000/api/users

# Download files
curl -O https://example.com/file.zip
wget https://example.com/file.zip  # If installed
```

## Disk Usage

```bash
# Check disk space
df -h

# Directory size
du -sh directory/

# List directory sizes
du -h --max-depth=1

# Find large files
find . -type f -size +100M
```

## Environment & Path

```bash
# Show environment variables
env
printenv

# Show PATH
echo $PATH

# Show specific variable
echo $NODE_ENV

# Set environment variable
export NODE_ENV=development

# Add to PATH
export PATH="/usr/local/bin:$PATH"
```

## Shell & Terminal

```bash
# Current shell
echo $SHELL

# Available shells
cat /etc/shells

# Change shell
chsh -s /bin/zsh

# Command history
history

# Clear terminal
clear
# or: Ctrl+L
```

## File Permissions (macOS)

```bash
# View permissions
ls -l filename

# Change permissions
chmod 755 filename      # rwxr-xr-x
chmod +x script.sh      # Add execute
chmod -w filename       # Remove write

# Change owner
sudo chown user:group filename
```

## Compression & Archives

```bash
# Create tar.gz
tar -czf archive.tar.gz directory/

# Extract tar.gz
tar -xzf archive.tar.gz

# Create zip
zip -r archive.zip directory/

# Extract zip
unzip archive.zip

# View archive contents
tar -tzf archive.tar.gz
unzip -l archive.zip
```

## System Information

```bash
# macOS version
sw_vers

# System info
uname -a

# Kernel version
uname -r  # e.g., 25.3.0

# Architecture
uname -m

# Hostname
hostname

# Uptime
uptime

# Memory usage
top -l 1 | head -n 10

# CPU info
sysctl -n machdep.cpu.brand_string
```

## Package Management (Homebrew)

```bash
# Install package
brew install [package]

# Update Homebrew
brew update

# Upgrade packages
brew upgrade

# Search package
brew search [package]

# List installed
brew list

# Uninstall package
brew uninstall [package]
```

## macOS-Specific Commands

```bash
# Open file/directory in Finder
open .
open filename.txt

# Open with specific app
open -a "Visual Studio Code" .

# Reveal in Finder
open -R filename

# Copy to clipboard
pbcopy < filename
echo "text" | pbcopy

# Paste from clipboard
pbpaste

# Flush DNS cache
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder

# Show hidden files in Finder
defaults write com.apple.finder AppleShowAllFiles YES
killall Finder
```

## Common Keyboard Shortcuts (Terminal)

| Shortcut | Action                   |
| -------- | ------------------------ |
| `Ctrl+C` | Kill current process     |
| `Ctrl+Z` | Suspend process          |
| `Ctrl+D` | Exit shell               |
| `Ctrl+L` | Clear screen             |
| `Ctrl+A` | Move to start of line    |
| `Ctrl+E` | Move to end of line      |
| `Ctrl+U` | Clear line before cursor |
| `Ctrl+K` | Clear line after cursor  |
| `Ctrl+R` | Search command history   |
| `↑/↓`    | Navigate command history |

## Git Integration (macOS)

```bash
# Git credential helper (macOS Keychain)
git config --global credential.helper osxkeychain

# Open .gitconfig
open ~/.gitconfig

# Git diff with macOS tools
git difftool
```

## Node Version Management (NVM)

```bash
# Install NVM (if not installed)
brew install nvm

# Use version from .nvmrc
nvm use

# Install Node version
nvm install 24

# List installed versions
nvm ls

# Set default version
nvm alias default 24
```

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 $(lsof -ti:3000)
```

### Permission Denied

```bash
# Run with sudo
sudo [command]

# Fix npm permissions (if needed)
sudo chown -R $(whoami) ~/.npm
```

### Command Not Found

```bash
# Rehash (for zsh)
rehash

# Source profile
source ~/.zshrc
source ~/.bash_profile
```

## Performance Monitoring

```bash
# Activity Monitor (GUI)
open -a "Activity Monitor"

# Top (terminal)
top

# Process list with sorting
top -o cpu  # Sort by CPU
top -o mem  # Sort by memory

# I/O statistics
iostat -w 1
```
