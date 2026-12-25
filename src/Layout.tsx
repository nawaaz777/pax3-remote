import { ReactNode } from 'react';

import Navbar from './components/Navbar';
import { isDemo } from './demo/isDemo';

interface Props {
  children: ReactNode;
}

export const PageLayout = ({ children }: Props) => {
  return (
    <div
      // eslint-disable-next-line react/no-unknown-property
      vaul-drawer-wrapper=""
      className="flex min-h-screen w-full flex-col"
    >
      {isDemo && (
        <div className="bg-green-700 px-4 py-1 text-center text-xs font-medium text-white">
          Demo mode. This is a simulated device, not a real one.
        </div>
      )}
      <Navbar />
      <div
        className="flex w-full grow items-center justify-center bg-neutral-100 
      dark:bg-black"
      >
        {children}
      </div>
    </div>
  );
};
