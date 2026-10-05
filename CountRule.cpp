#include "Scoring.h"

class CountRule : public Scoring
{
    private:
        int pointPer;
        Species targetSpecies;
    
    public:    
    CountRule (int pointPer, Species targetSpecies) : pointPer(pointPer), targetSpecies(targetSpecies) {}
    
    int calculateScore (const Card& card, const Forest& forest) const override
    {
        return forest.countSpecies(targetSpecies, "animal") * pointPer;
    }
};