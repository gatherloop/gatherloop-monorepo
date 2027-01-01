import React from 'react';

export const Link: React.FC<{ href: string; children?: React.ReactNode }> = ({
  href,
  children,
}) => React.createElement('a', { href }, children);
