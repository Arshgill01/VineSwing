save () 
{ 
    m=$1;
    { 
        echo "# Verdicts — $m (verbatim judge output)";
        echo;
        echo '```json';
        cat $J/$m/manifest.json;
        echo '```';
        for j in J1 J2 J3;
        do
            echo;
            echo "---";
            echo "# $j";
            cat $J/$m/$j/verdicts.md;
        done
    } > verdicts/$m.md
}
