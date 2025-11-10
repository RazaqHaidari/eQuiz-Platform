import Link from "next/link";

const Header = () => {
  return (
    <header>
      {/* This navigation bar is typically placed *below* the main logo/Sign Out bar, 
        or it's positioned next to the logo. 
      */}
      <nav className="px-4 py-2.5 flex items-center gap-6"> 
        {/* If this component is meant to be the main header, uncomment the logo block 
          and change 'justify-end' to 'justify-between' in the main navigation bar.
        */}
        
        {/* 🎯 Focused Styling for the Links on the Left */}
        <Link 
          href={"/quizz"} 
          className="text-sm font-medium text-gray-400 hover:text-white transition-colors duration-200 p-1 border-b-2 border-transparent hover:border-blue-500"
        >
          Sample Quizz
        </Link>
        
        <Link 
          href={"/quizz/new"} 
          className="text-sm font-medium text-gray-400 hover:text-white transition-colors duration-200 p-1 border-b-2 border-transparent hover:border-blue-500"
        >
          New Quizz
        </Link>
        
      </nav>
    </header>
  )
}

export default Header;