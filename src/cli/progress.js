const progress = () => {
  const getArgValue = (argName, defaultValue) => {
    const args = process.argv.slice(2);
    const index = args.indexOf(argName);
    if (index !== -1 && args[index + 1]) {
      return args[index + 1];
    }
    return defaultValue;
  };

  const duration = parseInt(getArgValue('--duration', '5000'), 10);
  const interval = parseInt(getArgValue('--interval', '100'), 10);
  const length = parseInt(getArgValue('--length', '30'), 10);
  const colorHex = getArgValue('--color', null);

  const hexToAnsi = (hex) => {
    if (!hex) return '';
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return ''; // Invalid hex

    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);

    return `\x1b[38;2;${r};${g};${b}m`;
  };

  const colorCode = hexToAnsi(colorHex);
  const resetCode = '\x1b[0m';

  let elapsedTime = 0;

  const updateProgressBar = () => {
    elapsedTime += interval;
    const progressPercent = Math.min(100, (elapsedTime / duration) * 100);

    const filledLength = Math.round((length * progressPercent) / 100);
    const emptyLength = length - filledLength;

    const filledBar = '█'.repeat(filledLength);
    const emptyBar = ' '.repeat(emptyLength);

    const coloredFilledBar = colorCode ? `${colorCode}${filledBar}${resetCode}` : filledBar;

    const bar = `[${coloredFilledBar}${emptyBar}]`;
    const percentage = `${Math.round(progressPercent)}%`;

    process.stdout.write(`\r${bar} ${percentage}`);

    if (elapsedTime >= duration) {
      clearInterval(timer);
      process.stdout.write('\nDone!\n');
    }
  };

  // Initial empty bar
  const initialBar = `[${' '.repeat(length)}] 0%`;
  process.stdout.write(initialBar);

  const timer = setInterval(updateProgressBar, interval);
};

progress();
