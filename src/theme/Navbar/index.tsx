import React from 'react';
import Navbar from '@theme-original/Navbar';
import DocVersionBanner from '@theme/DocVersionBanner';

export default function NavbarWithVersionBanner() {
  return (
    <>
      <DocVersionBanner />
      <Navbar />
    </>
  );
}
