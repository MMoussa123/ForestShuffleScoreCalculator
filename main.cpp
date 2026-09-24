#include <iostream>
#include <vector>
#include <string>

using namespace std;

int main()
{
    vector<string> trees;
    int input_type = 0;

    cout << "Tree types:\n"
            "1. Linden\n"
            "2. Oak\n"
            "3. Silver Fir\n"
            "4. Birch\n"
            "5. Beech\n"
            "6. Sycamore\n"
            "7. Douglas Fir\n"
            "8. Horse Chestnut\n";
    
    while (input_type != -1)
    {
        cout <<"Please enter the type of tree you wish to enter (-1 to exit): ";
        cin >> input_type;

        switch(input_type)
        {
            case 1: 
            trees.push_back("Linden");
            break;

            case 2: 
            trees.push_back("Oak");
            break;

            case 3: 
            trees.push_back("Silver Fir");
            break;

            case 4: 
            trees.push_back("Birch");
            break;

            case 5:
            trees.push_back("Beech");
            break;

            case 6:
            trees.push_back("Sycamore");
            break;

            case 7:
            trees.push_back("Douglas Fir");
            break;

            case 8:
            trees.push_back("Horse Chestnut");
            break;
        }
    }

    cout << "\nYou have entered the following trees:\n";
    for (int i = 0; i < trees.size(); i++)
    {
        cout << trees[i] << "\n";
    }

    
    return 0;
}