const Logo = ({ compact = false }: { compact?: boolean }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-1">
        <span
          style={{
            fontFamily: "'Oswald', sans-serif",
            fontWeight: 700,
            fontSize: '1.25rem',
            color: '#2563EB',
            letterSpacing: '-0.02em',
          }}
        >
          B.
        </span>
        <span
          style={{
            fontFamily: "'Oswald', sans-serif",
            fontWeight: 500,
            fontSize: '1rem',
            color: 'hsl(60, 10%, 90%)',
            letterSpacing: '0.08em',
          }}
        >
          ai
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span
        style={{
          fontFamily: "'Oswald', sans-serif",
          fontWeight: 700,
          fontSize: '1.75rem',
          color: '#2563EB',
          letterSpacing: '-0.02em',
          lineHeight: 1,
        }}
      >
        Buddash
      </span>
      <span
        style={{
          fontFamily: "'Oswald', sans-serif",
          fontWeight: 400,
          fontSize: '1.25rem',
          color: '#60A5FA',
          letterSpacing: '0.12em',
          lineHeight: 1,
          alignSelf: 'flex-end',
          paddingBottom: '0.1rem',
        }}
      >
        .ai
      </span>
    </div>
  );
};

export default Logo;
