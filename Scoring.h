#include "Card.h"
#include "Forest.h"

class Scoring
{
    public:
    virtual int calculateScore(const Card& card, const Forest& forest) const = 0;
    virtual ~Scoring() = default;
};