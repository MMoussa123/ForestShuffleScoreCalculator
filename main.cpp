#include <iostream>
#include <vector>
#include <string>

#include "Card.h"
#include "Tree.h"

using namespace std;

vector<Tree> input_trees();

int main()
{
    vector<Tree> trees = input_trees();

    cout << "\nYou have entered the following trees:\n";
    
    for (Tree& tree : trees)
    {
        cout << tree.get_name() << endl;
    }

    
    return 0;
}

vector<Tree> input_trees()
{
    vector<Tree> trees;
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
            trees.push_back(Tree(CardCategory::TREE, Species::LINDEN, "Linden"));
            break;

            case 2: 
            trees.push_back(Tree(CardCategory::TREE, Species::OAK, "Oak"));
            break;

            case 3: 
            trees.push_back(Tree(CardCategory::TREE, Species::SILVER_FIR, "Silver Fir"));
            break;

            case 4: 
            trees.push_back(Tree(CardCategory::TREE, Species::BIRCH, "Birch"));
            break;

            case 5:
            trees.push_back(Tree(CardCategory::TREE, Species::BEECH, "Beech"));
            break;

            case 6:
            trees.push_back(Tree(CardCategory::TREE, Species::SYCAMORE, "Sycamore"));
            break;

            case 7:
            trees.push_back(Tree(CardCategory::TREE, Species::DOUGLAS_FIR, "Douglas Fir"));
            break;

            case 8:
            trees.push_back(Tree(CardCategory::TREE, Species::HORSE_CHESTNUT, "Horse Chestnut"));
            break;
        }
    }

    return trees;
}