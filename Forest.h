#pragma once

#include "Card.h"
#include "Tree.h"

class Forest
{
    private:
        vector <Tree*> trees;
        vector <Card*> animals;
        vector <Card*> cave;
    
    public:
        virtual ~Forest() = default;

        vector<Tree*> getTrees() const { return trees; }
        void addTree(Tree* tree) { trees.push_back(tree); }
        
        vector<Card*> getAnimals() const { return animals; }
        void addAnimal(Card* animal) { animals.push_back(animal); }

        vector<Card*> getCave() const { return cave; }
        void addCave(Card* card) { cave.push_back(card); }

        int countSpecies (Species target, string type) const
        {
            int count = 0;

            switch (type == "animal" ? 1 : "tree" ? 2 : "cave" ? 3 : -1)
            {
                case 1:
                    for (auto& species : animals)
                    {
                        if (species->get_species() == target)
                        {
                            count++;
                        }
                    }
                    break;

                case 2:
                    for (auto& species : trees)
                    {
                        if (species->get_species() == target)
                        {
                            count++;
                        }
                    }
                    break;

                case 3:
                    for (auto& species : cave)
                    {
                        if (species->get_species() == target)
                        {
                            count++;
                        }
                    }
                    break;
            }

            return count;
        }
};